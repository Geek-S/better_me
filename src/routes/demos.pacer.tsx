import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useDebouncedValue, useThrottledValue } from '@tanstack/react-pacer'

export const Route = createFileRoute('/demos/pacer')({
  component: PacerDemo,
})

function PacerDemo() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">TanStack Pacer</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Debounce & Throttle Demo
        </h1>
        <p className="mb-8 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          TanStack Pacer provides composable rate-limiting hooks for React.
          Type in the inputs below to see debouncing and throttling in action.
        </p>

        <div className="grid gap-6 lg:grid-cols-2">
          <DebouncePanel />
          <ThrottlePanel />
        </div>
      </section>
    </main>
  )
}

function DebouncePanel() {
  const [input, setInput] = useState('')
  const [debouncedInput, debouncer] = useDebouncedValue(
    input,
    { wait: 500 },
    (state) => ({ isPending: state.isPending, executionCount: state.executionCount })
  )

  return (
    <div className="demo-panel">
      <h2 className="demo-section-title mb-1">Debounced Value</h2>
      <p className="demo-muted mb-4 text-sm">
        Updates <strong>500ms</strong> after you stop typing.
      </p>

      <label className="mb-2 block text-xs font-semibold text-[var(--sea-ink-soft)]">
        Type here:
      </label>
      <input
        type="text"
        className="demo-input mb-4"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Start typing..."
      />

      <div className="demo-card space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Raw input:</span>
          <span className="font-mono font-semibold text-[var(--sea-ink)]">
            {input || '—'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Debounced:</span>
          <span className="font-mono font-semibold text-[var(--lagoon-deep)]">
            {debouncedInput || '—'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Status:</span>
          <span className={`demo-pill ${debouncer.state.isPending ? 'text-[var(--lagoon-deep)]' : ''}`}>
            {debouncer.state.isPending ? 'Waiting...' : 'Idle'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Executions:</span>
          <span className="font-mono font-semibold text-[var(--sea-ink)]">
            {debouncer.state.executionCount}
          </span>
        </div>
      </div>
    </div>
  )
}

function ThrottlePanel() {
  const [input, setInput] = useState('')
  const [throttledInput, throttler] = useThrottledValue(
    input,
    { wait: 1000 },
    (state) => ({
      isPending: state.isPending,
      executionCount: state.executionCount,
    })
  )

  return (
    <div className="demo-panel">
      <h2 className="demo-section-title mb-1">Throttled Value</h2>
      <p className="demo-muted mb-4 text-sm">
        Updates at most once every <strong>1000ms</strong> while typing.
      </p>

      <label className="mb-2 block text-xs font-semibold text-[var(--sea-ink-soft)]">
        Type here:
      </label>
      <input
        type="text"
        className="demo-input mb-4"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Start typing..."
      />

      <div className="demo-card space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Raw input:</span>
          <span className="font-mono font-semibold text-[var(--sea-ink)]">
            {input || '—'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Throttled:</span>
          <span className="font-mono font-semibold text-[var(--lagoon-deep)]">
            {throttledInput || '—'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Status:</span>
          <span className={`demo-pill ${throttler.state.isPending ? 'text-[var(--lagoon-deep)]' : ''}`}>
            {throttler.state.isPending ? 'Throttling...' : 'Idle'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--sea-ink-soft)]">Executions:</span>
          <span className="font-mono font-semibold text-[var(--sea-ink)]">
            {throttler.state.executionCount}
          </span>
        </div>
      </div>
    </div>
  )
}
