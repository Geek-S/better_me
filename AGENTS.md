<!-- intent-skills:start -->
## Skill Loading

Before editing files for a substantial task:
- Run `pnpm dlx @tanstack/intent@latest list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm dlx @tanstack/intent@latest load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## Project Overview

**Better Me** — a blank TanStack Start application demonstrating seven TanStack libraries.

## Scaffold Command

```bash
npx @tanstack/cli@latest create better_me --agent --package-manager pnpm --tailwind
```

The `--tailwind` flag is deprecated and ignored (Tailwind is always enabled in current scaffolds). The `--agent` flag generates the `AGENTS.md` intent-skills block.

## Stack & Integrations

| Library | Version | Purpose |
|---------|---------|---------|
| TanStack Start (`@tanstack/react-start`) | 1.168.26 | Full-stack React framework (SSR, server functions, streaming) |
| TanStack Router (`@tanstack/react-router`) | 1.170.16 | Type-safe file-based routing |
| TanStack Intent (`@tanstack/intent`) | 0.3.3 | Skill-based AI guidance embedded in AGENTS.md |
| TanStack CLI (`@tanstack/cli`) | 0.69.5 | Project scaffolding tool |
| TanStack Hotkeys (`@tanstack/react-hotkeys`) | 0.10.0 | Declarative keyboard shortcuts |
| TanStack Pacer (`@tanstack/react-pacer`) | 0.22.1 | Debounce, throttle, rate-limit hooks |
| TanStack Virtual (`@tanstack/react-virtual`) | 3.14.5 | Headless virtualization for large lists |
| React | 19.2.7 | UI framework |
| Tailwind CSS | 4.3.2 | Utility-first CSS (via `@tailwindcss/vite`) |
| Vite | 8.1.2 | Build tool and dev server |
| TypeScript | 6.0.3 | Type checking |

## Commands

```bash
pnpm dev          # Start dev server on port 3000
pnpm build        # Production build (client + SSR)
pnpm preview      # Preview production build
pnpm test         # Run Vitest tests
pnpm generate-routes  # Regenerate routeTree.gen.ts
```

## Project Structure

```
src/
  components/
    Header.tsx        # Top nav with theme toggle and demo links
    Footer.tsx        # Site footer
    ThemeToggle.tsx   # Light/dark/auto theme switcher
  routes/
    __root.tsx        # Root layout (html shell, devtools, theme init)
    index.tsx         # Home page — library overview with demo links
    about.tsx         # About page
    demos.hotkeys.tsx  # TanStack Hotkeys demo (useHotkey, useHotkeys)
    demos.pacer.tsx    # TanStack Pacer demo (useDebouncedValue, useThrottledValue)
    demos.virtual.tsx  # TanStack Virtual demo (10k-item virtualized list)
  router.tsx          # Router factory (createRouter, Register module augmentation)
  routeTree.gen.ts    # Auto-generated route tree — do NOT edit manually
  styles.css          # Tailwind v4 imports, design tokens (light/dark), utility classes
```

## Architecture Decisions

1. **File-based routing** — TanStack Router generates `routeTree.gen.ts` from files in `src/routes/`. Use dot notation (`demos.hotkeys.tsx`) for nested URL paths without layout routes.
2. **Isomorphic by default** — All code runs on both server and client. Use `createServerFn` for server-only logic.
3. **Vite plugin order matters** — `devtools()` must be FIRST in `vite.config.ts`, then `tailwindcss()`, `tanstackStart()`, `viteReact()`.
4. **Type inference** — Never cast or annotate inferred TanStack types. Use `Register` module augmentation for router typing.
5. **No `src/start.ts` yet** — The default TanStack Start scaffold doesn't create a `createStart` config file. Add one when middleware or global configuration is needed.

## Environment Variables

No environment variables are currently configured. The `.gitignore` includes `.env`. When adding server functions or external APIs, create a `.env` file and prefix client-accessible variables with `VITE_`.

## Known Gotchas

- The TanStack CLI `--tailwind` flag is deprecated — Tailwind v4 is always included.
- `pnpm` v11+ ignores the `pnpm.onlyBuiltDependencies` field in `package.json` (use `pnpm.onlyBuiltDependenciesFile` or `.npmrc` instead).
- When copying `node_modules` between directories, pnpm's virtual store symlinks may break. Run `rm -rf node_modules && pnpm install` to fix.
- The `HotkeysProvider` must wrap components that use `useHotkey`/`useHotkeys`.
- `useVirtualizer` requires a ref to the scroll container and `position: absolute` on virtual items.

## Next Steps

- Add a database integration (Drizzle, Prisma, or TanStack DB)
- Set up authentication via server functions and session cookies
- Add form handling with TanStack Form
- Add data fetching with TanStack Query
- Configure deployment target (Cloudflare Workers, Vercel, Netlify, or Node.js/Docker)
