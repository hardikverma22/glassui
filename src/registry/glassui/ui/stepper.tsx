'use client'
import * as React from 'react'
import { cn, clamp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { MaterialProp } from '../lib/glass/materials'
import { Surface, type SurfaceHandle } from './surface'
import { NumberRoll } from './number-roll'

export type StepperProps = {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  /** Change per press. Default 1. */
  step?: number
  /** Change per Shift-press, Shift+arrow and Page Up/Down. Default ten steps. */
  largeStep?: number
  /** Visible label beside the stepper. Without one, pass aria-label. */
  label?: React.ReactNode
  'aria-label'?: string
  /** Number formatting for the value, e.g. `{ style: 'percent' }`. */
  format?: Intl.NumberFormatOptions
  /** Shown after the value, e.g. "min". */
  unit?: React.ReactNode
  /** What screen readers hear, e.g. `(v) => `${v} minutes``. */
  formatValue?: (value: number) => string
  disabled?: boolean
  className?: string
}

const GLASS: MaterialProp = { base: 'frosted', tint: [1, 1, 1, 0.44], frost: 8, refraction: 16, rim: 0.95, specular: 0.7 }
const decimals = (n: number) => (String(n).split('.')[1] ?? '').length

/**
 * A stepper on one capsule of glass. Pressing a side pushes the glass that way, as if the press
 * displaced the liquid; holding repeats, faster the longer you hold; at a limit the glass gives a
 * small elastic bump instead of doing nothing. The value rolls digit by digit. Shift-press jumps
 * by ten steps. One tab stop: a spin button you drive with the arrow keys.
 */
export function Stepper({
  value: valueProp, defaultValue, onValueChange, min = 0, max = 100, step = 1, largeStep, label, 'aria-label': ariaLabel,
  format, unit, formatValue, disabled, className,
}: StepperProps) {
  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(() => clamp(defaultValue ?? min, min, max))
  const value = controlled ? valueProp! : inner
  const valueRef = React.useRef(value)
  React.useLayoutEffect(() => { valueRef.current = value })
  const big = largeStep ?? step * 10
  const id = React.useId()
  const glass = React.useRef<SurfaceHandle | null>(null)

  // lean: -1 pressing minus, +1 pressing plus. bump: the elastic nudge at a limit.
  const st = React.useRef({ lean: createSpring(0, { omega: 20, zeta: 0.62 }), bump: createSpring(0, { omega: 26, zeta: 0.35 }) })
  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) { snapSpring(s.lean); snapSpring(s.bump, 0) }
    else { if (stepSpring(s.lean, dt)) moving = true; if (stepSpring(s.bump, dt)) moving = true }
    glass.current?.invalidate()
    return moving
  })
  const shape = React.useCallback((w: number, h: number, pad: number) => {
    const { lean, bump } = st.current
    const l = lean.x
    const a = Math.abs(l)
    return { cx: pad + w / 2 + l * 5 + bump.x * 5, cy: pad + h / 2, hx: w / 2 + a * 4, hy: h / 2 + a * 1.6, r: h / 2 + a * 1.6 }
  }, [])

  const commit = (next: number) => {
    const d = decimals(step)
    const v = Number(clamp(Math.round(next / step) * step, min, max).toFixed(d))
    if (v === valueRef.current) return false
    valueRef.current = v
    if (!controlled) setInner(v)
    onValueChange?.(v)
    return true
  }
  // One change in a direction. Returns false at a limit, after giving the bump.
  const nudge = (dir: -1 | 1, amount: number) => {
    const moved = commit(valueRef.current + dir * amount)
    if (!moved) { const b = st.current.bump; b.v += dir * 26; wake() }
    return moved
  }
  const lean = (dir: -1 | 0 | 1) => { st.current.lean.target = dir; wake() }

  // Press and hold: one step now, then repeats that start slow and speed up.
  const timer = React.useRef<number | undefined>(undefined)
  const stop = () => { window.clearTimeout(timer.current); timer.current = undefined; lean(0) }
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const press = (dir: -1 | 1, e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    lean(dir)
    const amount = e.shiftKey ? big : step
    if (!nudge(dir, amount)) return
    let delay = 420
    const tick = () => {
      if (!nudge(dir, amount)) { stop(); return }
      delay = Math.max(45, delay * 0.78)
      timer.current = window.setTimeout(tick, delay)
    }
    timer.current = window.setTimeout(tick, delay)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    const keys: Record<string, () => void> = {
      ArrowUp: () => nudge(1, e.shiftKey ? big : step), ArrowRight: () => nudge(1, e.shiftKey ? big : step),
      ArrowDown: () => nudge(-1, e.shiftKey ? big : step), ArrowLeft: () => nudge(-1, e.shiftKey ? big : step),
      PageUp: () => nudge(1, big), PageDown: () => nudge(-1, big),
      Home: () => commit(min), End: () => commit(max),
    }
    const run = keys[e.key]
    if (!run) return
    e.preventDefault()
    run()
    const dir = /Up|Right|End/.test(e.key) ? 1 : -1
    lean(dir)
    window.setTimeout(() => lean(0), 110)
  }

  const text = formatValue ? formatValue(value) : `${new Intl.NumberFormat('en-US', format).format(value)}${typeof unit === 'string' ? ` ${unit}` : ''}`
  const side = (dir: -1 | 1) => {
    const atLimit = dir < 0 ? value <= min : value >= max
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={dir < 0 ? 'Decrease' : 'Increase'}
        aria-controls={`${id}-value`}
        disabled={disabled}
        onPointerDown={(e) => press(dir, e)}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        // Screen readers and switch access "click" without a pointer press.
        onClick={(e) => { if (e.detail === 0) nudge(dir, e.shiftKey ? big : step) }}
        className={cn(
          'relative z-[1] grid h-full w-11 shrink-0 place-items-center rounded-full text-[var(--glass-ink)] outline-none transition-opacity duration-150 disabled:cursor-not-allowed [&_svg]:size-[18px]',
          atLimit && 'opacity-35',
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d={dir < 0 ? 'M6 12h12' : 'M6 12h12M12 6v12'} />
        </svg>
      </button>
    )
  }

  return (
    <div className={cn('inline-flex items-center gap-3', disabled && 'opacity-50', className)}>
      {label && <span id={`${id}-label`} className="text-[15px] font-medium text-[var(--glass-ink,#1f2a33)]">{label}</span>}
      <Surface
        glassRef={glass}
        shape={shape}
        material={GLASS}
        adaptive
        radius="pill"
        fallback="box"
        className="inline-flex h-11 select-none items-center rounded-full has-[[role=spinbutton]:focus-visible]:outline-2 has-[[role=spinbutton]:focus-visible]:outline-offset-4 has-[[role=spinbutton]:focus-visible]:outline-solid has-[[role=spinbutton]:focus-visible]:outline-[var(--glass-focus,#2f6f96)]"
      >
        {side(-1)}
        <span
          id={`${id}-value`}
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={label ? undefined : ariaLabel}
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={text}
          aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
          className="relative z-[1] min-w-[3.5ch] px-1 text-center text-[17px] font-semibold tabular-nums text-[var(--glass-ink)] outline-none"
        >
          <NumberRoll value={value} format={format} locale="en-US" aria-hidden="true" />
          {unit != null && <span aria-hidden="true" className="ml-1 text-[13px] font-medium text-[var(--glass-ink-muted)]">{unit}</span>}
        </span>
        {side(1)}
      </Surface>
    </div>
  )
}
