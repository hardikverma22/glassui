'use client'
import * as React from 'react'
import { cn, lerp } from '../lib/utils'
import { createSpring, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import { GlassSurface, type GlassHandle } from './glass-surface'
import type { Material } from '../lib/glass/materials'

export type GlassInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  /** Visible label. It floats above the text once you type or focus. */
  label: string
  /** Hint or error text under the field. */
  description?: string
  error?: string
  leading?: React.ReactNode
  /** Show a clear button when there is text. */
  clearable?: boolean
  /** Classes for the glass field itself (className goes on the outer wrapper). */
  fieldClassName?: string
}

/**
 * A text field on glass. Frosted while idle so it reads as a surface; on focus the frost clears
 * and the rim brightens, like breath leaving a window. Floating label, hint, error and clear button.
 */
export const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(function GlassInput(
  { label, description, error, leading, clearable = false, className, fieldClassName, id, value, defaultValue, onChange, onFocus, onBlur, placeholder, ...props },
  ref,
) {
  const autoId = React.useId()
  const inputId = id ?? `glass-input-${autoId}`
  const descId = description || error ? `${inputId}-desc` : undefined
  const innerRef = React.useRef<HTMLInputElement | null>(null)
  const [filled, setFilled] = React.useState(!!(value ?? defaultValue))
  const [focused, setFocused] = React.useState(false)
  const glass = React.useRef<GlassHandle | null>(null)
  const st = React.useRef({ f: createSpring(0, { omega: 14, zeta: 0.8 }) })

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (getCapabilities().reducedMotion) snapSpring(s.f)
    else moving = stepSpring(s.f, dt)
    glass.current?.invalidate()
    return moving
  })
  React.useEffect(() => { st.current.f.target = focused ? 1 : 0; wake() }, [focused, wake])
  React.useEffect(() => { if (value !== undefined) setFilled(String(value).length > 0) }, [value])
  // Keep "filled" honest after browser autofill and form resets (no change event fires for those).
  React.useEffect(() => {
    const el = innerRef.current
    if (!el) return
    const sync = () => setFilled(el.value.length > 0)
    const form = el.form
    const onReset = () => window.setTimeout(sync, 0)
    el.addEventListener('animationstart', sync)
    form?.addEventListener('reset', onReset)
    sync()
    return () => { el.removeEventListener('animationstart', sync); form?.removeEventListener('reset', onReset) }
  }, [])

  const live = React.useCallback((): Partial<Material> => {
    const f = Math.max(0, Math.min(1, st.current.f.x))
    return { frost: lerp(14, 1.5, f), tint: [1, 1, 1, lerp(0.34, 0.12, f)], rim: lerp(0.7, 1, f), refraction: lerp(10, 16, f), shadow: lerp(0.1, 0.18, f) }
  }, [])

  return (
    <div className={cn('grid gap-1.5', className)}>
      <GlassSurface
        glassRef={glass}
        liveMaterial={live}
        material="frosted"
        radius={18}
        adaptive
        className={cn('flex h-14 items-center gap-2 px-4 text-[var(--glass-ink)]', error && 'ring-1 ring-[#c2410c]/60', fieldClassName)}
        onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); innerRef.current?.focus() } }}
      >
        {leading && <span aria-hidden="true" className="text-[var(--glass-ink-muted)]">{leading}</span>}
        <div className="relative h-full flex-1">
          <input
            ref={(n) => { innerRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) ref.current = n }}
            id={inputId}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder ?? ' '}
            aria-invalid={!!error || undefined}
            aria-describedby={descId}
            onChange={(e) => { setFilled(e.target.value.length > 0); onChange?.(e) }}
            onFocus={(e) => { setFocused(true); onFocus?.(e) }}
            onBlur={(e) => { setFocused(false); onBlur?.(e) }}
            className="glass-input peer absolute inset-x-0 bottom-2 h-7 w-full bg-transparent text-[15px] outline-none placeholder:text-transparent focus:placeholder:text-[var(--glass-ink-muted)]"
            {...props}
          />
          <label
            htmlFor={inputId}
            className={cn(
              'pointer-events-none absolute left-0 top-1/2 origin-left -translate-y-1/2 text-[15px] text-[var(--glass-ink-muted)] transition-[translate,scale,top,color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
              'peer-focus:top-2 peer-focus:translate-y-0 peer-focus:scale-[0.8] peer-focus:font-medium',
              'peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:scale-[0.8] peer-[:not(:placeholder-shown)]:font-medium',
              'peer-autofill:top-2 peer-autofill:translate-y-0 peer-autofill:scale-[0.8]',
            )}
          >
            {label}
          </label>
        </div>
        {clearable && filled && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => {
              const el = innerRef.current
              if (!el) return
              const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
              setter?.call(el, '')
              el.dispatchEvent(new Event('input', { bubbles: true }))
              setFilled(false)
              el.focus()
            }}
            className="grid size-7 place-items-center rounded-full text-[var(--glass-ink-muted)] hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus)]"
          >
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6"><path d="M2 2l8 8M10 2l-8 8" /></svg>
          </button>
        )}
      </GlassSurface>
      {(error || description) && (
        <p id={descId} aria-live={error ? 'polite' : undefined} className={cn('px-1 text-[13px]', error ? 'font-medium text-[#b23c0c]' : 'text-[var(--glass-ink-muted)]')}>{error ?? description}</p>
      )}
    </div>
  )
})
