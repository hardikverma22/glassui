'use client'
import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cn, clamp, lerp } from '../lib/utils'
import { createSpring, setSpringConfig, snapSpring, stepSpring } from '../lib/glass/springs'
import { getCapabilities, useTicker } from '../hooks/use-glass-motion'
import type { Material } from '../lib/glass/materials'
import { Surface, type SurfaceHandle } from './surface'

/** 'medium' is about half the screen, 'large' nearly all of it; a number below 1 is a fraction of the screen, above 1 a height in px. */
export type SheetDetent = 'medium' | 'large' | number

// Spread (not a JSX attribute) so the shadcn CLI keeps Radix's asChild in Base UI projects.
const slot = { asChild: true } as const

type Ctx = { open: boolean; setOpen: (v: boolean) => void }
const SheetContext = React.createContext<Ctx | null>(null)
const useSheet = () => {
  const c = React.useContext(SheetContext)
  if (!c) throw new Error('Sheet parts must be inside <Sheet>')
  return c
}

export type SheetProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children: React.ReactNode }

/** A bottom sheet of glass with detents, a grabber and swipe to dismiss. Radix Dialog underneath. */
export function Sheet({ open, defaultOpen, onOpenChange, children }: SheetProps) {
  const controlled = open !== undefined
  const [inner, setInner] = React.useState(!!defaultOpen)
  const isOpen = controlled ? !!open : inner
  const setOpen = React.useCallback((v: boolean) => { if (!controlled) setInner(v); onOpenChange?.(v) }, [controlled, onOpenChange])
  return (
    <SheetContext.Provider value={{ open: isOpen, setOpen }}>
      <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>{children}</DialogPrimitive.Root>
    </SheetContext.Provider>
  )
}

export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

export type SheetContentProps = {
  /** Shown at the top and used as the accessible name. */
  title: React.ReactNode
  description?: React.ReactNode
  /** Heights the sheet rests at, smallest first. Default medium and large. */
  detents?: SheetDetent[]
  /** Which detent it opens at (index into detents). Default 0. */
  initialDetent?: number
  /** Hide the close button (keep another way out, such as a Done button). */
  hideClose?: boolean
  /** Width cap, px. Default 640. */
  maxWidth?: number
  className?: string
  children?: React.ReactNode
}

const GAP_TOP = 56 // room above a large sheet
const FLOAT = 8 // a medium sheet floats this far from the edges
const OVER = 48 // a large sheet's glass runs this far past the bottom, so its bottom corners are hidden
const OPEN = { omega: 15, zeta: 0.88 }
const CLOSE = { omega: 19, zeta: 1 }
// Rubber band past the largest detent: it gives, but less and less.
const rubber = (x: number, d: number) => (1 - 1 / ((x * 0.55) / d + 1)) * d

/**
 * The sheet itself. Drag the grabber or the header: it follows the finger exactly, and on release
 * it carries the throw to the detent the throw points at, or dismisses. At medium it floats inset
 * with round corners; pulled to large it widens to the edges and turns more opaque, for reading.
 */
export function SheetContent({ title, description, detents = ['medium', 'large'], initialDetent = 0, hideClose, maxWidth = 640, className, children }: SheetContentProps) {
  const { open, setOpen } = useSheet()
  const [mounted, setMounted] = React.useState(open)
  const glass = React.useRef<SurfaceHandle | null>(null)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const scrimRef = React.useRef<HTMLDivElement | null>(null)
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const glassEl = React.useRef<HTMLElement | null>(null)

  const st = React.useRef({
    h: createSpring(0, OPEN), // visible height, px
    V: 800, W: 1200, // viewport
    heights: [] as number[],
    detent: initialDetent,
    open: false,
    drag: null as null | { y0: number; h0: number; samples: { t: number; y: number }[]; id: number },
  })

  const heightsFor = () => {
    const s = st.current
    const large = s.V - GAP_TOP
    return detents.map((d) => clamp(d === 'medium' ? Math.max(320, s.V * 0.5) : d === 'large' ? large : d <= 1 ? s.V * d : d, 120, large))
  }

  // Geometry for the current height: how far it has grown from the smallest detent toward the largest.
  const layout = () => {
    const s = st.current
    const hs = s.heights
    const lo = hs[0] ?? 320, hi = hs[hs.length - 1] ?? s.V - GAP_TOP
    const h = Math.max(0, s.h.x)
    const t = hi > lo ? clamp((h - lo) / (hi - lo), 0, 1) : 1
    const sheetW = Math.min(s.W, maxWidth)
    // On a phone-width screen a medium sheet floats in from the sides; on wider screens it is a
    // centred column and only lifts off the bottom.
    const inset = sheetW >= s.W ? lerp(FLOAT, 0, t) : 0
    return { h, t, inset, bottom: lerp(FLOAT, 0, t), r: lerp(34, 24, t) }
  }

  const place = () => {
    const s = st.current
    const L = layout()
    const top = s.V - L.bottom - L.h
    // Content: fixed width (never reflows while moving), clipped to the visible height.
    const p = panelRef.current
    if (p) {
      p.style.transform = `translate3d(0, ${top}px, 0)`
      p.style.clipPath = `inset(0 0 ${Math.max(0, s.heights[s.heights.length - 1] - L.h)}px 0 round ${L.r}px ${L.r}px ${lerp(L.r, 0, L.t)}px ${lerp(L.r, 0, L.t)}px)`
    }
    const g = glassEl.current
    if (g) g.style.transform = `translate3d(0, ${top}px, 0)`
    const sc = scrimRef.current
    if (sc) sc.style.opacity = String(clamp(L.h / Math.max(1, s.heights[0] ?? 320), 0, 1))
  }

  const wake = useTicker((dt) => {
    const s = st.current
    let moving = false
    if (!s.drag) {
      if (getCapabilities().reducedMotion) snapSpring(s.h)
      else moving = stepSpring(s.h, dt)
    }
    place()
    glass.current?.invalidate()
    if (!s.open && s.h.x < 1 && !moving && !s.drag) { snapSpring(s.h, 0); setMounted(false); return false }
    return moving || !!s.drag
  })

  const measure = () => {
    const s = st.current
    s.V = window.innerHeight
    s.W = document.documentElement.clientWidth
    s.heights = heightsFor()
  }

  const goTo = (i: number, velocity = 0) => {
    const s = st.current
    s.detent = clamp(i, 0, s.heights.length - 1)
    setSpringConfig(s.h, OPEN)
    s.h.target = s.heights[s.detent]
    s.h.v = velocity
    wake()
  }

  // Opening mounts the sheet straight away (adjusted during render, not in an effect).
  if (open && !mounted) setMounted(true)

  // Open and close.
  React.useLayoutEffect(() => {
    const s = st.current
    if (open) {
      s.open = true
      measure()
      goTo(Math.min(initialDetent, s.heights.length - 1))
    } else if (s.open) {
      s.open = false
      setSpringConfig(s.h, CLOSE)
      s.h.target = 0
      wake()
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!mounted) return
    const onResize = () => { measure(); const s = st.current; if (s.open && !s.drag) { s.h.target = s.heights[s.detent]; snapSpring(s.h) } place() }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [mounted]) // eslint-disable-line react-hooks/exhaustive-deps

  // Dragging: 1:1 with the pointer; a rubber band above the largest detent.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    if ((e.target as HTMLElement).closest('button:not([data-sheet-grabber]), a, input, textarea, select')) return
    const s = st.current
    e.currentTarget.setPointerCapture(e.pointerId)
    s.drag = { y0: e.clientY, h0: s.h.x, samples: [{ t: performance.now(), y: e.clientY }], id: e.pointerId }
    s.h.v = 0
    wake()
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = st.current
    const d = s.drag
    if (!d || d.id !== e.pointerId) return
    const max = s.heights[s.heights.length - 1]
    const raw = d.h0 + (d.y0 - e.clientY)
    s.h.x = raw > max ? max + rubber(raw - max, 60) : Math.max(0, raw)
    const now = performance.now()
    d.samples.push({ t: now, y: e.clientY })
    while (d.samples.length > 2 && now - d.samples[0].t > 90) d.samples.shift()
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = st.current
    const d = s.drag
    if (!d || d.id !== e.pointerId) return
    s.drag = null
    // Release speed over the last ~90 ms, px/s (positive grows the sheet).
    const a = d.samples[0], b = d.samples[d.samples.length - 1]
    const v = b.t > a.t ? ((a.y - b.y) / (b.t - a.t)) * 1000 : 0
    // Where the throw would carry it, then the detent nearest that.
    const projected = s.h.x + v * 0.18
    const lo = s.heights[0]
    if (projected < lo * 0.55 || (v < -1200 && s.h.x < lo)) { setSpringConfig(s.h, CLOSE); s.h.v = v; setOpen(false); return }
    let best = 0
    s.heights.forEach((hh, i) => { if (Math.abs(hh - projected) < Math.abs(s.heights[best] - projected)) best = i })
    goTo(best, clamp(v, -3000, 3000))
  }

  // At a smaller detent, scrolling the content first grows the sheet (as on iPhone). A native,
  // non-passive listener, so the scroll can be held back while the sheet grows.
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el || !mounted) return
    const onWheel = (e: WheelEvent) => {
      const s = st.current
      if (e.deltaY > 4 && s.open && !s.drag && s.detent < s.heights.length - 1) { e.preventDefault(); goTo(s.heights.length - 1) }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [mounted]) // eslint-disable-line react-hooks/exhaustive-deps

  const live = React.useCallback((): Partial<Material> => {
    const t = layout().t
    // Floating at medium it is clear enough to show the page; at large it carries reading content, so more opaque.
    return { tint: [1, 1, 1, lerp(0.58, 0.88, t)], frost: lerp(10, 16, t) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const shape = React.useCallback((w: number, _h: number, pad: number) => {
    const L = layout()
    const height = L.h + lerp(0, OVER, L.t)
    return { cx: pad + w / 2, cy: pad + height / 2, hx: Math.max(0, w / 2 - L.inset), hy: height / 2, r: L.r }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null
  // The sheet's geometry lives in the animation state (the ticker writes the transform every
  // frame without re-rendering); this render only seeds the first frame from it.
  /* eslint-disable react-hooks/refs */
  const s = st.current
  const sheetW = Math.min(s.W, maxWidth)
  const x0 = (s.W - sheetW) / 2
  const largeH = s.heights[s.heights.length - 1] ?? 600
  return (
    <DialogPrimitive.Portal forceMount>
      <DialogPrimitive.Overlay forceMount {...slot}>
        <div ref={scrimRef} className="fixed inset-0 z-[90] bg-[rgb(12_18_24/0.28)] opacity-0" />
      </DialogPrimitive.Overlay>
      <Surface
        ref={(n: HTMLElement | null) => { glassEl.current = n }}
        glassRef={glass}
        shape={shape}
        liveMaterial={live}
        material="frosted"
        aria-hidden="true"
        fallback="none"
        className="pointer-events-none fixed top-0 z-[91]"
        style={{ left: x0, width: sheetW, height: largeH + OVER, transform: `translate3d(0, ${s.V}px, 0)` }}
      />
      <DialogPrimitive.Content
        forceMount
        ref={panelRef}
        onOpenAutoFocus={(e) => { e.preventDefault(); panelRef.current?.querySelector<HTMLElement>('[data-sheet-grabber]')?.focus({ preventScroll: true }) }}
        className={cn('glass-sheet fixed top-0 z-[92] flex flex-col text-[var(--glass-ink,#1f2a33)] outline-none', className)}
        style={{ left: x0 + FLOAT, width: sheetW - FLOAT * 2, height: largeH, transform: `translate3d(0, ${s.V}px, 0)` }}
        /* eslint-enable react-hooks/refs */
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        <div
          className="shrink-0 cursor-grab touch-none select-none px-5 pb-3 pt-2 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <button
            type="button"
            data-sheet-grabber=""
            aria-label="Resize sheet"
            onKeyDown={(e) => {
              const k = e.key
              if (k === 'ArrowUp') { e.preventDefault(); goTo(st.current.detent + 1) }
              else if (k === 'ArrowDown') { e.preventDefault(); goTo(st.current.detent - 1) }
            }}
            onClick={(e) => { if (e.detail === 0) goTo((st.current.detent + 1) % st.current.heights.length) }}
            className="mx-auto grid h-5 w-12 place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)]"
          >
            <span className="h-[5px] w-9 rounded-full bg-[rgb(31_42_51/0.22)]" />
          </button>
          <div className="mt-1.5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <DialogPrimitive.Title className="font-[family-name:var(--glass-font-display)] text-xl font-semibold tracking-tight">{title}</DialogPrimitive.Title>
              {description && <DialogPrimitive.Description className="mt-0.5 text-sm text-[var(--glass-ink-muted)]">{description}</DialogPrimitive.Description>}
            </div>
            {!hideClose && (
              <DialogPrimitive.Close aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-full bg-[rgb(31_42_51/0.08)] text-[var(--glass-ink-muted)] transition-colors hover:bg-[rgb(31_42_51/0.14)] hover:text-[var(--glass-ink)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)]">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="size-4"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </DialogPrimitive.Close>
            )}
          </div>
        </div>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
          {children}
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}
