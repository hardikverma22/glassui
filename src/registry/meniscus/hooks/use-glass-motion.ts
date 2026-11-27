'use client'
import * as React from 'react'
import { getRenderer } from '../lib/glass/renderer'
import { readCapabilities, watchCapabilities, type Capabilities } from '../lib/glass/capabilities'

/**
 * Runs `fn(dt)` on the shared frame loop. Return true from `fn` while something is still moving.
 * Call the returned `wake()` after changing a target so the loop starts again.
 */
export function useTicker(fn: (dt: number) => boolean) {
  const ref = React.useRef(fn)
  React.useLayoutEffect(() => { ref.current = fn })
  React.useEffect(() => getRenderer().addTicker((dt) => ref.current(dt)), [])
  return React.useCallback(() => getRenderer().schedule(), [])
}

const SERVER_CAPS: Capabilities = { webgl2: false, reducedMotion: false, reducedTransparency: false, moreContrast: false, forcedColors: false }

let snapshot: Capabilities = SERVER_CAPS
let started = false
const subscribers = new Set<() => void>()
function start() {
  if (started || typeof window === 'undefined') return
  started = true
  const update = () => {
    snapshot = { ...readCapabilities(), webgl2: getRenderer().supported }
    subscribers.forEach((f) => f())
  }
  update()
  watchCapabilities(update)
  getRenderer().onSupportChange(update)
}
const subscribe = (cb: () => void) => {
  subscribers.add(cb)
  start()
  return () => { subscribers.delete(cb) }
}

/** Live view of the user's motion/transparency/contrast settings and WebGL2 support (shared store). */
export function useCapabilities(): Capabilities {
  return React.useSyncExternalStore(subscribe, () => snapshot, () => SERVER_CAPS)
}

/** Non-hook read, for tickers. */
export const getCapabilities = () => { start(); return snapshot }

export function useReducedMotion() {
  return useCapabilities().reducedMotion
}
