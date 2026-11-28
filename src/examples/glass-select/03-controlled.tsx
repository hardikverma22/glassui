'use client'
import * as React from 'react'
import { GlassSelect, NumberRoll } from '@/components/glassui'

const plans = { starter: 9, team: 29, business: 79 }

export default function Example() {
  const [plan, setPlan] = React.useState<keyof typeof plans>('team')
  return (
    <div className="grid justify-items-center gap-5">
      <p className="font-display text-5xl font-semibold tracking-[-0.03em]">
        <NumberRoll value={plans[plan]} format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} suffix={<span className="ml-1 text-xl font-medium text-[var(--glass-ink-muted)]">/mo</span>} />
      </p>
      <GlassSelect aria-label="Plan" value={plan} onValueChange={(v) => setPlan(v as keyof typeof plans)} options={[{ value: 'starter', label: 'Starter' }, { value: 'team', label: 'Team' }, { value: 'business', label: 'Business' }]} />
    </div>
  )
}

export const meta = { title: 'Controlled', description: 'value and onValueChange drive the price above it.', height: 400 }
