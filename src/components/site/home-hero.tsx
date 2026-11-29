'use client'
import * as React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Backdrop, Button, Toaster, type SceneName } from '@/registry/glassui'
import { StillApp } from '@/components/still/still-app'
import { CopyButton } from './copy-button'
import { SITE, withOrigin } from '@/lib/docs'

const EASE = [0.22, 1, 0.36, 1] as const
const LINES = [['Glass', 'you', 'can'], ['read', 'through.']]

/** The hero: one headline that arrives out of a blur, a line of copy and two actions. */
export function HomeHero() {
  const reduce = useReducedMotion()
  const [cmd, setCmd] = React.useState(`npx shadcn@latest add ${SITE}/r/glassui.json`)
  React.useEffect(() => setCmd((c) => withOrigin(c)), [])
  let w = 0

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Two soft colour fields: the glass needs colour, not only ink, to show what it is. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-[22%] h-[46vh] w-[44vw] rounded-full bg-[radial-gradient(closest-side,rgb(143_191_224/0.55),transparent)]" />
        <div className="absolute right-[6%] top-[34%] h-[42vh] w-[40vw] rounded-full bg-[radial-gradient(closest-side,rgb(242_179_147/0.5),transparent)]" />
        <div className="absolute left-[38%] top-[58%] h-[30vh] w-[30vw] rounded-full bg-[radial-gradient(closest-side,rgb(168_220_196/0.45),transparent)]" />
      </div>

      <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center sm:px-6">
        <h1 id="hero-title" className="font-display text-[clamp(56px,11.5vw,168px)] font-medium leading-[0.86] tracking-[-0.045em] text-slate">
          {LINES.map((line, li) => (
            <span key={li} className="block">
              {line.map((word, wi) => {
                const i = w++
                return (
                  <React.Fragment key={word}>
                    {wi > 0 && ' '}
                    <motion.span
                      className="inline-block"
                      initial={reduce ? false : { opacity: 0, y: '0.32em', filter: 'blur(14px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ duration: 0.9, delay: 0.08 + i * 0.07, ease: EASE }}
                    >
                      {word}
                    </motion.span>
                  </React.Fragment>
                )
              })}
            </span>
          ))}
        </h1>

        <motion.div
          className="mt-14 grid justify-items-center gap-7"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: EASE }}
        >
          <p className="max-w-[46ch] text-lg leading-relaxed text-slate-2 sm:text-xl">
            Liquid glass components for React. Real refraction, springs that settle, and text that stays readable over anything.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="dark" size="lg"><Link href="/components">Browse components</Link></Button>
            <CopyButton variant="frosted" size="lg" text={cmd}>
              <span className="font-mono text-[13px]"><span aria-hidden="true" className="mr-2 text-[var(--glass-ink-muted)]">$</span>npx shadcn add glassui</span>
            </CopyButton>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/** Still, the demo app, on its own stage. It rises into place once as you scroll to it. */
export function HomeStill() {
  const reduce = useReducedMotion()
  const [scene, setScene] = React.useState<SceneName>('sky')
  const ref = React.useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1])
  const radius = useTransform(scrollYProgress, [0, 1], [56, 34])
  return (
    <section aria-labelledby="still-title" className="px-2 sm:px-3">
      <div className="mx-auto max-w-6xl px-4 pb-12 text-center sm:px-6">
        <h2 id="still-title" className="font-display text-[clamp(32px,4.4vw,56px)] font-medium leading-[1] tracking-[-0.03em]">One app, made only of glass.</h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-slate-2">Still is a focus timer built entirely from Glass UI components. Everything in it is live: start the timer, mix the sounds, press ⌘K.</p>
      </div>
      <motion.div ref={ref} style={reduce ? undefined : { scale, borderRadius: radius }} className="overflow-hidden will-change-transform">
        <Backdrop scene={scene} className="overflow-hidden">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
            <StillApp scene={scene} onSceneChange={setScene} />
          </div>
        </Backdrop>
      </motion.div>
      <p className="mx-auto mt-6 max-w-6xl px-4 text-center text-[15px] text-slate-2 sm:px-6">
        Still saves your tasks in this browser. <Link href="/app" className="font-semibold text-slate underline decoration-1 underline-offset-4 hover:decoration-2">Open it full screen →</Link> Or see <Link href="/examples/tarn" className="font-semibold text-slate underline decoration-1 underline-offset-4 hover:decoration-2">Tarn</Link>, a lake-monitoring dashboard built the same way.
      </p>
      <Toaster />
    </section>
  )
}
