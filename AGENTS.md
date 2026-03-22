# AGENTS.md — UNESCO Bingo

## Project overview

A web app for tracking and sharing UNESCO World Heritage Site visits.
See `docs/unesco-bingo-mvp.md` for the full MVP spec.

## Stack

- **Language**: TypeScript (strict)
- **UI**: React
- **Build/Dev**: Vite
- **Tests**: Vitest
- **CSS**: Tailwind CSS v4 with custom design tokens
- **Routing**: TanStack Router (code-based, not
  file-based)
- **Components**: `shadcn/ui` (radix variant only) for
  vendored primitives
- **Linting**: ESLint + Prettier
- **Deployment**: Netlify (future)

## Directory conventions

```
scripts/            # Non-runtime utility scripts
src/
  components/       # Reusable components
    ui/
      primitives/   # Vendored shadcn/ui primitives (radix)
      layout/       # Reusable layout building blocks
      patterns/     # Reusable app-level patterns
  data/             # UNESCO site data (JSON)
  types/            # Shared/domain types (local types
                    #   live with their owners)
  views/            # Feature/view-level components
  router.tsx        # Code-based route definitions
docs/
  plans/            # Step-by-step implementation plans
  requirements/     # Requirements per step
  resources/        # Design primitives, reference material
```

## Routing

Routes are defined in `src/router.tsx` using TanStack
Router's code-based API. New routes should be added as
`createRoute()` calls and appended to the route tree.
The file-based routing plugin (`@tanstack/router-plugin`)
is intentionally not used to keep the dependency footprint
minimal.

## Coding conventions

- **Code quality over speed.** Prioritize extensibility
  and maintainability.
- Use `import type` for type-only imports.
- Wrap comments at 80 characters.
- Unit tests for all non-presentational, non-vendored code.
- Keep commits small and focused.
- Always use the `radix-ui` variant of `shadcn/ui`
  components.

## Styling

- Design tokens are defined in
  `docs/resources/design-primitives.md`.
- Primary brand color: **PANK** (a vivid pink).
- Accent palette: teal, amber, violet.
- Neutral palette: Tailwind `stone`.
- Display/title font: Playfair Display SC (Google Fonts).
- Body font: Georgia, Times New Roman fallback stack.
- Link color: Tailwind `sky-800`.

## Licensing caution

Be extremely careful about licensing and sourcing for
any content related to UNESCO sites. Do not assume
content is freely available.
