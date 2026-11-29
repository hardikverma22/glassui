'use client'
import { ContextMenu, toast } from '@/components/glassui'

const files = [['Release notes.md', '12 KB · edited 2 min ago'], ['Roadmap.key', '4.1 MB · edited yesterday'], ['Invoices.xlsx', '88 KB · edited Monday']]

export default function Example() {
  return (
    <ul className="grid w-full max-w-sm gap-2">
      {files.map(([name, meta]) => (
        <li key={name}>
          <ContextMenu
            items={[
              { type: 'label', label: name },
              { label: 'Open', onSelect: () => toast(`Opened ${name}`) },
              { label: 'Rename…', onSelect: () => toast('Rename would start') },
              { label: 'Duplicate', shortcut: '⌘D', onSelect: () => toast(`Duplicated ${name}`) },
              { type: 'separator' },
              { label: 'Move to Trash', destructive: true, confirm: 'Move to Trash?', onSelect: () => toast.warning(`${name} moved to Trash`) },
            ]}
          >
            <div tabIndex={0} className="flex items-center justify-between rounded-2xl bg-white/85 px-4 py-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--glass-focus,#2f6f96)]">
              <span className="font-medium">{name}</span>
              <span className="text-[13px] text-[var(--glass-ink-muted)]">{meta}</span>
            </div>
          </ContextMenu>
        </li>
      ))}
    </ul>
  )
}

export const meta = { title: 'On list rows', description: 'Each row lifts on its own. A label row names what the actions apply to; Move to Trash asks for a second press. Focus a row and press Shift+F10 to open it from the keyboard.' }
