import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(47,106,74,0.18),transparent_66%)]" />
        <p className="island-kicker mb-3">Better Me — TanStack Start</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Start simple, ship quickly.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          A blank TanStack Start app wired up with seven TanStack libraries.
          Explore the demos below to see each library in action.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="/about"
            className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-5 py-2.5 text-sm font-semibold text-[var(--lagoon-deep)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
          >
            About This Starter
          </a>
          <a
            href="https://tanstack.com/router"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[rgba(23,58,64,0.2)] bg-white/50 px-5 py-2.5 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:border-[rgba(23,58,64,0.35)]"
          >
            Router Guide
          </a>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: 'TanStack Start',
            desc: 'Full-stack React framework with SSR, server functions, and streaming.',
            href: 'https://tanstack.com/start',
          },
          {
            title: 'TanStack Router',
            desc: 'Type-safe routing with file-based routes, loaders, and preloading.',
            href: 'https://tanstack.com/router',
          },
          {
            title: 'TanStack Intent',
            desc: 'Skill-based AI guidance embedded in AGENTS.md for library-specific patterns.',
            href: 'https://tanstack.com/intent',
          },
          {
            title: 'TanStack CLI',
            desc: 'Scaffolding and project generation — used to bootstrap this app.',
            href: 'https://tanstack.com/cli',
          },
        ].map((item, index) => (
          <a
            key={item.title}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="island-shell feature-card rise-in rounded-2xl p-5 no-underline"
            style={{ animationDelay: `${index * 90 + 80}ms` }}
          >
            <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
              {item.title}
            </h2>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{item.desc}</p>
          </a>
        ))}
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-3">
        <Link
          to="/demos/hotkeys"
          className="island-shell feature-card rise-in rounded-2xl p-5 no-underline"
          style={{ animationDelay: '440ms' }}
        >
          <p className="island-kicker mb-2">Interactive Demo</p>
          <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
            TanStack Hotkeys
          </h2>
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
            Register keyboard shortcuts declaratively with useHotkey and useHotkeys.
          </p>
        </Link>
        <Link
          to="/demos/pacer"
          className="island-shell feature-card rise-in rounded-2xl p-5 no-underline"
          style={{ animationDelay: '530ms' }}
        >
          <p className="island-kicker mb-2">Interactive Demo</p>
          <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
            TanStack Pacer
          </h2>
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
            Debounce, throttle, rate-limit, and queue values and callbacks.
          </p>
        </Link>
        <Link
          to="/demos/virtual"
          className="island-shell feature-card rise-in rounded-2xl p-5 no-underline"
          style={{ animationDelay: '620ms' }}
        >
          <p className="island-kicker mb-2">Interactive Demo</p>
          <h2 className="mb-2 text-base font-semibold text-[var(--sea-ink)]">
            TanStack Virtual
          </h2>
          <p className="m-0 text-sm text-[var(--sea-ink-soft)]">
            Virtualize a 10,000-row list — only visible items render.
          </p>
        </Link>
      </section>

      <section className="island-shell mt-8 rounded-2xl p-6">
        <p className="island-kicker mb-2">Quick Start</p>
        <ul className="m-0 list-disc space-y-2 pl-5 text-sm text-[var(--sea-ink-soft)]">
          <li>
            Run <code>pnpm dev</code> to start the dev server on port 3000.
          </li>
          <li>
            Edit <code>src/routes/</code> to add pages — routes auto-generate.
          </li>
          <li>
            Run <code>pnpm dlx @tanstack/intent@latest load &lt;skill&gt;</code>{' '}
            before editing files for AI-guided best practices.
          </li>
          <li>
            Tweak design tokens in <code>src/styles.css</code>.
          </li>
        </ul>
      </section>
    </main>
  )
}
