import { useRef } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useVirtualizer } from '@tanstack/react-virtual'

export const Route = createFileRoute('/demos/virtual')({
  component: VirtualDemo,
})

const COLORS = [
  '#4fb8b2', '#328f97', '#2f6a4a', '#6ec89a',
  '#56c6be', '#7ed3bf', '#246f76', '#1a5c4a',
  '#8de5db', '#60d7cf', '#3d9e8f', '#4a8c6e',
]

function generateItems(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item #${i + 1}`,
    subtitle: `This is a virtualized row — only visible rows are rendered.`,
    color: COLORS[i % COLORS.length],
  }))
}

const ITEMS = generateItems(10_000)

function VirtualDemo() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">TanStack Virtual</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          Virtualized List Demo
        </h1>
        <p className="mb-6 max-w-3xl text-base leading-8 text-[var(--sea-ink-soft)]">
          TanStack Virtual renders only the items visible in the viewport, making
          it efficient for large lists. The list below contains{' '}
          <strong className="text-[var(--sea-ink)]">10,000 items</strong>, but only
          a handful are rendered at any time.
        </p>

        <VirtualList />
      </section>
    </main>
  )
}

function VirtualList() {
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: ITEMS.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64,
    overscan: 5,
  })

  const virtualItems = virtualizer.getVirtualItems()

  return (
    <div className="demo-panel p-0 overflow-hidden">
      <div className="border-b border-[var(--line)] px-5 py-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-[var(--sea-ink)]">
          {ITEMS.length.toLocaleString()} total items
        </span>
        <span className="demo-pill">
          {virtualItems.length} rendered
        </span>
      </div>

      <div
        ref={parentRef}
        className="overflow-auto"
        style={{ height: '480px' }}
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const item = ITEMS[virtualRow.index]
            return (
              <div
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={virtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-3 transition-colors hover:bg-[rgba(79,184,178,0.06)]">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.id}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-sm font-semibold text-[var(--sea-ink)]">
                      {item.name}
                    </p>
                    <p className="m-0 truncate text-xs text-[var(--sea-ink-soft)]">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-mono text-[var(--sea-ink-soft)]">
                    Row {virtualRow.index}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
