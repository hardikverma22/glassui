'use client'
import * as React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { GlassBackdrop, GlassButton, GlassSurface, Toaster, type GlassHandle, type SceneName } from '@/registry/meniscus'
import { StillApp } from '@/components/still/still-app'
import { SITE, withOrigin } from '@/lib/docs'

const EASE = [0.22, 1, 0.36, 1] as const
const LINES = [['Glass', 'you', 'can'], ['read', 'through.']]

/**
 * The hero is one idea: a real piece of glass resting on the headline. It bends the letters under
 * it (the engine paints the page beneath and refracts it), and you can pick it up and move it.
 */
export function HomeHero() {
  const reduce = useReducedMotion()
  const area = React.useRef<HTMLDivElement | null>(null)
  const glass = React.useRef<GlassHandle | null>(null)
  const [cmd, setCmd] = React.useState(`npx shadcn@latest add ${SITE}/r/meniscus.json`)
  const [copied, setCopied] = React.useState(false)
  const [moved, setMoved] = React.useState(false)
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

      <div ref={area} className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center sm:px-6">
        <div className="relative">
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
        {/* The lens: real glass over real type. Drag it anywhere in the hero. */}
        <motion.div
          className="absolute right-[3%] top-[53%] z-10 cursor-grab touch-none active:cursor-grabbing sm:right-[7%]"
          drag={!reduce}
          dragConstraints={area}
          dragElastic={0.12}
          dragTransition={{ bounceStiffness: 320, bounceDamping: 26, power: 0.25 }}
          onDragStart={() => setMoved(true)}
          onUpdate={() => glass.current?.invalidate()}
          initial={reduce ? false : { opacity: 0, scale: 0.6, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0.35, visualDuration: 0.8, delay: 0.75 }}
          whileTap={reduce ? undefined : { scale: 1.04 }}
        >
          <GlassSurface
            glassRef={glass}
            role="img"
            aria-label="A glass lens resting on the headline, bending the letters under it"
            radius="pill"
            pad={36}
            material={{ base: 'clear', frost: 0, tint: [1, 1, 1, 0.04], refraction: 11, bevel: 18, magnify: 1.26, chroma: 0.04, rim: 1, specular: 0.85, shadow: 0.14, shadowBlur: 26, shadowY: 12 }}
            className="block h-[clamp(64px,10vw,118px)] w-[clamp(150px,26vw,310px)]"
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap text-[13px] font-medium text-slate-2"
            animate={{ opacity: moved ? 0 : 1 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: moved ? 0 : 1.6 }}
          >
            Drag the glass
          </motion.span>
        </motion.div>

        </div>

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
            <GlassButton asChild variant="dark" size="lg"><Link href="/components">Browse components</Link></GlassButton>
            <button
              type="button"
              onClick={() => { void navigator.clipboard?.writeText(cmd); setCopied(true); window.setTimeout(() => setCopied(false), 1600) }}
              className="group inline-flex h-13 items-center gap-3 rounded-full border border-[rgb(31_42_51/0.14)] bg-white/50 px-5 font-mono text-[13px] text-slate backdrop-blur-sm transition-colors hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--mn-focus)]"
            >
              <span aria-hidden="true" className="text-slate-2">$</span>
              <span>npx shadcn add meniscus</span>
              <span className="rounded-md bg-[rgb(31_42_51/0.07)] px-2 py-0.5 font-sans text-xs font-medium">{copied ? 'Copied' : 'Copy'}</span>
              <span className="sr-only"> the full install command</span>
            </button>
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
        <p className="mx-auto mt-4 max-w-[52ch] text-slate-2">Still is a focus timer built entirely from Meniscus components. Everything in it is live: start the timer, mix the sounds, press ⌘K.</p>
      </div>
      <motion.div ref={ref} style={reduce ? undefined : { scale, borderRadius: radius }} className="overflow-hidden will-change-transform">
        <GlassBackdrop scene={scene} className="overflow-hidden">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
            <StillApp scene={scene} onSceneChange={setScene} />
            <p className="mt-8 text-center text-sm text-[var(--mn-ink-muted,#4a5864)]">
              Still saves your tasks in this browser. <Link href="/app" className="font-semibold text-slate underline decoration-1 underline-offset-4">Open it full screen</Link>
            </p>
          </div>
        </GlassBackdrop>
      </motion.div>
      <Toaster />
    </section>
  )
}
