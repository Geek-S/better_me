import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { HotkeysProvider, useHotkey, useHotkeys } from '@tanstack/react-hotkeys'

export const Route = createFileRoute('/demos/hotkeys')({
  component: HotkeysDemo,
})

function HotkeysDemo() {
  return (
    <HotkeysProvider>
      <main className="page-wrap px-4 py-12">
        <section className="island-shell rounded-2xl p-6 sm:p-8">
          <p className="island-kicker mb-2">TanStack Hotkeys</p>
          <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
            Keyboard Shortcuts Demo
          </h1>
          <p className="mb-8 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
            TanStack Hotkeys provides a declarative way to register keyboard shortcuts
            in your React application. Press the keys below to see them in action.
          </p>

          <div className="grid gap-6 sm:grid-cols-2">
            <SingleHotkeyCard />
            <MultipleHotkeysCard />
          </div>
        </section>
      </main>
    </HotkeysProvider>
  )
}

function SingleHotkeyCard() {
  const [count, setCount] = useState(0)
  const [lastKey, setLastKey] = useState('None')

  useHotkey('Mod+k', (e) => {
    e.preventDefault()
    setCount((c) => c + 1)
    setLastKey('Mod+K')
  })

  return (
    <div className="demo-panel">
      <h2 className="demo-section-title mb-3">Single Hotkey (useHotkey)</h2>
      <p className="demo-muted mb-4 text-sm">
        Press <kbd className="demo-pill">Ctrl/⌘ + K</kbd> to increment the counter.
      </p>
      <div className="flex flex-col gap-3">
        <div className="demo-card">
          <p className="m-0 text-sm font-semibold text-[var(--sea-ink)]">
            Last key pressed: <span className="text-[var(--lagoon-deep)]">{lastKey}</span>
          </p>
          <p className="m-0 mt-2 text-sm text-[var(--sea-ink-soft)]">
            Count: <span className="font-bold text-[var(--sea-ink)]">{count}</span>
          </p>
        </div>
      </div>
    </div>
  )
}

function MultipleHotkeysCard() {
  const [actions, setActions] = useState<string[]>([])

  const addAction = (action: string) => {
    setActions((prev) => [action, ...prev].slice(0, 5))
  }

  useHotkeys([
    {
      hotkey: 'n',
      callback: () => addAction('New (N)'),
    },
    {
      hotkey: 's',
      callback: () => addAction('Save (S)'),
    },
    {
      hotkey: 'd',
      callback: () => addAction('Delete (D)'),
    },
    {
      hotkey: 'Escape',
      callback: () => {
        setActions([])
        addAction('Cleared (Escape)')
      },
    },
  ])

  return (
    <div className="demo-panel">
      <h2 className="demo-section-title mb-3">Multiple Hotkeys (useHotkeys)</h2>
      <p className="demo-muted mb-4 text-sm">
        Try pressing{' '}
        <kbd className="demo-pill">N</kbd>{' '}
        <kbd className="demo-pill">S</kbd>{' '}
        <kbd className="demo-pill">D</kbd>{' '}
        <kbd className="demo-pill">Escape</kbd>
      </p>
      <div className="demo-card">
        {actions.length === 0 ? (
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
            Press a key to see actions here...
          </p>
        ) : (
          <ul className="m-0 list-none space-y-1 p-0">
            {actions.map((action, i) => (
              <li
                key={`${action}-${i}`}
                className="text-sm text-[var(--sea-ink)]"
                style={{ opacity: 1 - i * 0.15 }}
              >
                {action}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
