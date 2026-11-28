'use client'
import { GlassButton, GlassMenu, toast } from '@/components/glassui'

function Icon({ d }: { d: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

export default function Example() {
  return (
    <div className="flex items-center gap-2">
      <GlassButton onClick={() => toast('Saved')}>Save</GlassButton>
      {/* The overflow button keeps the toolbar to its most frequent action. */}
      <GlassMenu
        aria-label="More actions"
        align="end"
        className="w-11 px-0"
        items={[
          { label: 'Export as PDF', icon: <Icon d="M12 3v12M7 10l5 5 5-5M5 21h14" />, onSelect: () => toast('Exported') },
          { label: 'Print…', icon: <Icon d="M7 9V3h10v6M6 18H4v-7h16v7h-2M7 14h10v7H7z" />, shortcut: '⌘P' },
          { label: 'Move to archive', icon: <Icon d="M4 4h16v5H4zM6 9v11h12V9M10 13h4" />, disabled: true },
          { type: 'separator' },
          { label: 'Delete', icon: <Icon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />, destructive: true, confirm: 'Delete for good?', onSelect: () => toast.warning('Deleted') },
        ]}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
      </GlassMenu>
    </div>
  )
}

export const meta = { title: 'Overflow in a toolbar', description: 'Aligned to the end, the menu grows leftwards from the button’s right edge. Disabled rows stay visible so people know the action exists, and Delete asks before it runs.', height: 380 }
