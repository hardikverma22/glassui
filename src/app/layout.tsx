import type { Metadata } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import './globals.css'

const bricolage = Bricolage_Grotesque({ variable: '--font-bricolage', subsets: ['latin'], display: 'swap' })
const instrument = Instrument_Sans({ variable: '--font-instrument', subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Glass UI · Liquid glass components for React', template: '%s · Glass UI' },
  description: 'Accessible liquid glass components for React and Tailwind, with real refraction and spring physics. Install with the shadcn CLI.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${instrument.variable} antialiased`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only z-[200] rounded-full bg-[var(--glass-ink)] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        {children}
      </body>
    </html>
  )
}
