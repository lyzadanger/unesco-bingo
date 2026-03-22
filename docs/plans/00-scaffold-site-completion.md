# Step 0 completion notes

## Status: complete

All acceptance criteria met. The following commands pass:

- `npm run dev` — starts Vite dev server
- `npm run build` — TypeScript type-check + production build
- `npm test` — Vitest test suite
- `npm run lint` — ESLint with type-checked rules
- `npm run format:check` — Prettier format verification

## Decisions made during implementation

- **TanStack Router: code-based routing.** File-based routing
  (via `@tanstack/router-plugin`) was considered but dropped
  in favor of explicit code-based route definitions to keep
  the dependency footprint minimal. Can be revisited if the
  route count grows significantly.

- **ESLint 9 (not 10).** `eslint-plugin-react-hooks@7.0.1`
  does not yet declare ESLint 10 peer support. Pinned to
  ESLint 9 with `defineConfig` from `eslint/config`.

- **Split tsconfig.** Uses project references
  (`tsconfig.app.json` + `tsconfig.node.json`) so the
  TypeScript project service covers both app sources and
  build config files for type-checked linting.

- **shadcn/ui tokens stubbed, not installed.** Semantic
  token aliases (`--primary`, `--background`, etc.) are
  defined in `src/index.css` but `shadcn/ui` itself is not
  vendored yet. Ready for future use.

## Deferred to future steps

- Netlify deployment configuration
- `shadcn/ui` component vendoring
- UNESCO dataset ingestion
- Feature implementation (tracking, sharing, etc.)
