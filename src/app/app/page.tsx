import type { Metadata } from 'next'
import { StillScreen } from './still-screen'

export const metadata: Metadata = {
  title: 'Still · a calm focus timer',
  description: 'Still is a focus timer with an ambient sound mixer and a task list, built entirely from Glass UI glass components.',
}

export default function Page() {
  return <StillScreen />
}
