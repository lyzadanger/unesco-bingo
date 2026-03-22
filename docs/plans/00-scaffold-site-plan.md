# Step 0 implementation plan: scaffold site and dependencies

## Purpose

Implement the MVP scaffolding requirements so the app can run locally with
`npm run dev` and render a blank placeholder page, while setting a maintainable
foundation for future UNESCO Bingo phases.

## Inputs and constraints

- MVP direction from `docs/unesco-bingo-mvp.md`
- Requirements from `docs/requirements/00-scaffold-site.md`
- Styling primitives from `docs/resources/design-primitives.md`
- Stack choices:
  - TypeScript + React
  - Vite + Vitest
  - Tailwind CSS v4
  - TanStack Router
  - ESLint + Prettier
  - Future `shadcn/ui` should use radix variant only
- Engineering conventions:
  - Prioritize code quality and extensibility over speed
  - Add `AGENTS.md` context for future agent work
  - Keep changes small and commit frequently
  - Add unit tests for non-presentational, non-vendored code

## Acceptance criteria

- `npm run dev` starts and serves a blank placeholder page
- App is TypeScript + React + Vite based
- Tailwind v4 is installed and tokenized with project primitives
- TanStack Router is installed and used for the landing route
- Required initial folder structure exists
- Linting and formatting are configured and passing

## Phase-by-phase execution plan

### 1) Preflight and baseline

1. Initialize repository metadata and package baseline.
2. Add `AGENTS.md` with conventions from MVP and requirements.
3. Confirm local environment assumptions (Node/npm versions).

**Deliverables**

- Initialized project metadata
- `AGENTS.md` present and aligned with project conventions

### 2) Bootstrap app runtime

1. Scaffold Vite React TypeScript app.
2. Add baseline npm scripts:
   - `dev`, `build`, `preview`
   - `test`, `test:watch`
3. Render a dead-simple placeholder page from app entry.

**Deliverables**

- Local app starts with `npm run dev`
- Placeholder page renders successfully
- Tests can execute with `npm test`

### 3) Scaffold directory structure

Create required structure and add placeholder index/readme files as needed:

- `scripts/`
- `src/components/`
- `src/components/ui/primitives/`
- `src/components/ui/layout/`
- `src/components/ui/patterns/`
- `src/data/`
- `src/types/`
- `src/views/`

**Deliverables**

- Required directories exist and are discoverable for future work

### 4) Add linting and formatting

1. Configure ESLint for TypeScript + React.
2. Configure Prettier and script targets.
3. Add check scripts suitable for CI.
4. Ensure type imports use `import type` where relevant.

**Deliverables**

- `npm run lint` passes
- `npm run format:check` passes

### 5) Install Tailwind v4 and design primitives

1. Install and wire Tailwind v4.
2. Implement typography primitives:
   - Display/titles: Playfair Display SC
   - Body: Georgia, Times New Roman fallback stack
3. Implement color primitives:
   - Tailwind stone palette baseline
   - Custom PANK, teal accent, amber accent, violet accent CSS vars
4. Establish expected token aliases for future `shadcn/ui` integration.

**Deliverables**

- Tailwind styles apply in app
- Color and typography primitives are available and documented

### 6) Add TanStack Router baseline

1. Install TanStack Router.
2. Set up minimal route tree.
3. Route `/` to a simple view component in `src/views`.

**Deliverables**

- App renders through router
- Landing view is visible at root route

### 7) Validate and document completion

1. Run full checks:
   - `npm run dev`
   - `npm run build`
   - `npm test`
   - `npm run lint`
   - `npm run format:check`
2. Record implementation notes and any deferred decisions.

**Deliverables**

- All scaffold checks pass
- Completion notes captured in docs

## Suggested commit boundaries

Create small commits that map to milestones:

1. baseline init + `AGENTS.md`
2. Vite/React/TypeScript/Vitest scaffold
3. directory structure
4. lint + prettier
5. Tailwind + tokens/primitives
6. TanStack Router + placeholder view
7. final docs + verification pass

## Out of scope for this step

- Netlify deployment setup
- Full `shadcn/ui` component vendoring
- UNESCO dataset ingestion and feature implementation
- Auth, persistence, sharing controls beyond basic placeholder scaffolding
