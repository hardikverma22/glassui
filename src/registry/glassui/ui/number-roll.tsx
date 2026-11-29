'use client'
import * as React from 'react'
import { cn } from '../lib/utils'
import { createSpring, snapSpring, stepSpring, type Spring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'

export type NumberRollProps = {
  value: number
  /** Intl.NumberFormat options (decimals, currency, percent…). */
  format?: Intl.NumberFormatOptions
  locale?: string
  className?: string
  /** Extra text after the number, e.g. "km". */
  suffix?: React.ReactNode
  ref?: React.Ref<HTMLSpanElement>
} & Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'>

/**
 * A number that rolls. Each digit spins on its own spring, higher places a touch slower, with a
 * soft motion blur at speed. Screen readers get the plain formatted value.
 */
const noop = () => () => {}
const readerLocale = () => navigator.language || 'en-US'
const serverLocale = () => 'en-US'

export function NumberRoll({ value, format, locale, className, suffix, ref, ...rest }: NumberRollProps) {
  // Without a locale, render en-US on the server and the first client pass (so hydration matches),
  // then switch to the reader's own locale.
  const auto = React.useSyncExternalStore(noop, readerLocale, serverLocale)
  const loc = locale ?? auto
  const text = React.useMemo(() => new Intl.NumberFormat(loc, format).format(value), [value, format, loc])
  const chars = text.split('')
  const cols = React.useRef(new Map<number, { el: HTMLSpanElement | null; s: Spring }>())
  const digitCount = chars.filter((c) => /\d/.test(c)).length

  const wake = useTicker((dt) => {
    let moving = false
    const reduce = getCapabilities().reducedMotion
    for (const c of cols.current.values()) {
      if (reduce) snapSpring(c.s)
      else if (stepSpring(c.s, dt)) moving = true
      if (c.el) {
        const blur = Math.min(2.2, Math.abs(c.s.v) * 0.09)
        c.el.style.transform = `translateY(${(-c.s.x * 10).toFixed(3)}%)`
        c.el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : ''
      }
    }
    return moving
  })

  // Index digits from the right so place values keep their column as the number grows.
  // Each column's spring is cached across renders (and driven by the ticker, not by React), so
  // reading and seeding that cache here is deliberate.
  /* eslint-disable react-hooks/refs */
  let place = 0
  const nodes = chars.map((ch, i) => i).reverse().map((i) => {
    const ch = chars[i]
    if (!/\d/.test(ch)) return <span key={`s${i}-${ch}`} className="inline-block h-[1em] leading-none">{ch}</span>
    const p = place++
    const d = Number(ch)
    let c = cols.current.get(p)
    if (!c) {
      c = { el: null, s: createSpring(d, { omega: 15 - Math.min(p, 5) * 1.3, zeta: 0.72 }) }
      cols.current.set(p, c)
    }
    c.s.target = d
    const col = c
    return (
      // An invisible 0 sizes the column to the font's own (tabular) digit width, so any typeface
      // spaces like static text.
      <span key={`d${p}`} className="relative inline-block h-[1em] overflow-hidden leading-none [mask-image:linear-gradient(transparent,#000_18%,#000_82%,transparent)]">
        <span className="invisible block leading-none">0</span>
        <span ref={(n) => { col.el = n }} className="absolute inset-x-0 top-0 flex flex-col items-center will-change-transform" style={{ transform: `translateY(${-col.s.x * 10}%)` }}>
          {Array.from({ length: 10 }, (_, k) => <span key={k} className="block h-[1em] leading-none">{k}</span>)}
        </span>
      </span>
    )
  }).reverse()
  /* eslint-enable react-hooks/refs */

  React.useEffect(() => {
    for (const k of [...cols.current.keys()]) if (k >= digitCount) cols.current.delete(k)
    wake()
  }, [text, digitCount, wake])

  return (
    <span ref={ref} className={cn('inline-flex items-baseline tabular-nums', className)} {...rest}>
      <span className="sr-only">{text}</span>
      {/* The clipped digit columns have no text baseline of their own; a zero-width glyph gives the
          row a real one, so a suffix like "km" sits on the same line as the digits. */}
      <span aria-hidden="true" className="inline-flex items-end leading-none"><span className="invisible inline-block w-0 leading-none">0</span>{nodes}</span>
      {suffix}
    </span>
  )
}
