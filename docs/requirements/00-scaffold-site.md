# Step 0: Scaffold out the site and dependencies

## Phase goal

Scaffold out a site to support building the MVP.

## Deliverable

Can run the site with `npm run dev` and see a blank placeholder page.

## Tasks

- init `git` repo and commit `docs` directory
- `npm init`
- Install React, configure `vite`
- Establish additional directories and structure
- Add linting and formatting
- Install and configure Tailwind 4
  - Establish colors and typography based on the design-primitives document in the resources folder
  - Populate the expected set of `shadcn/ui` tokens
- Install TanStack router
- Establish dead simple landing page view component and serve it

## Suggested Structure

Here is a subset of the structure to use. Make decisions about other directories as needed.

- `scripts` -> Any non-runtime/utility scripts for, e.g., re-fetching UNESCO site data
- `src/components` -> Holds all _reusable_ components
- `src/components/ui/` -> All reusable primitives and patterns
  - `src/components/ui/primitives` -> Reusable primitives, typically vendored from `shadcn/ui`
  - `src/components/ui/layout` -> Reusable basic building blocks for layout. Should be applicable to anywhere in the app.
  - `src/components/ui/patterns` -> Reusable application components/patterns, typically presentational
- `src/data` -> Where data (at least initially) about UNESCO sites will initially reside, in JSON files
- `src/types` -> Location for _shared_ or domain types. Other, local types can live with their owners.
- `src/views` -> Feature and orchestration, view-level components

## Keep in mind

- Please feel encouraged to interact with me and ask for input on things or prompt for any missing information _before you begin_.
- Keep steps comprehensibly small, and commit frequently.
- I think I want to deploy to netlify, but we don't need to deal with that right now.
- I'll want to vendor in `shadcn/ui` components in future steps, but it doesn't need to be set up yet other than getting tokens sorted.

## Next Steps

After we get the site scaffolded, I’ll fill in requirements for the MVP phases and we'll work on those one by one.
