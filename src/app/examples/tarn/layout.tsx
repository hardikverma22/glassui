import type { Metadata, Viewport } from 'next'
import { Public_Sans, Source_Serif_4 } from 'next/font/google'
import '@/components/tarn/tarn.css'

// Public Sans: a plain, sturdy government face, at home in a ranger's tool. Source Serif only
// names the lakes, the way water is lettered on a printed chart. Both load on this page only.
const sans = Public_Sans({ variable: '--font-sans-ui', subsets: ['latin'], display: 'swap' })
const display = Source_Serif_4({ variable: '--font-display', subsets: ['latin'], weight: ['600'], display: 'swap' })

export const metadata: Metadata = {
  title: 'Tarn · lake observatory example',
  description: 'Tarn is a lake-monitoring dashboard built entirely from Glass UI components: a live depth chart, a lake switcher, alerts in an Island, and readings you can scrub through.',
}

export const viewport: Viewport = { themeColor: '#e8ece6' }

export default function TarnLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Dialogs, the palette and toasts render at the end of <body>, outside this wrapper: give them Tarn's type too. */}
      <style>{`body:has(.tarn) { font-family: ${sans.style.fontFamily}, ui-sans-serif, system-ui, sans-serif; --glass-font-display: ${sans.style.fontFamily}; --glass-ink: #14232d; }`}</style>
      <div className={`tarn ${sans.variable} ${display.variable} antialiased`}>{children}</div>
    </>
  )
}
