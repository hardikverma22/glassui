import type { Metadata } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import './globals.css'

const bricolage = Bricolage_Grotesque({ variable: '--font-bricolage', subsets: ['latin'], display: 'swap' })
const instrument = Instrument_Sans({ variable: '--font-instrument', subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Meniscus · Liquid glass components for React', template: '%s · Meniscus' },
  description: 'Accessible liquid glass components for React and Tailwind, with real refraction and spring physics. Install with the shadcn CLI.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${instrument.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
