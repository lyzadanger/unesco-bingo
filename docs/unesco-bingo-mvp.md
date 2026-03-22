# MVP: UNESCO World Heritage Site Tracker

## Idea and Problem Statement

**I’d like a way to track and share all of the UNESCO World Heritage Sites I’ve visited.**

One of the things I love to do is sit at home and flip through a book containing all 1031 sites that existed in 2015 (_World Heritage Sites_, 7th Edition, UNESCO Publishing). Finding interesting sites to visit inspires travel plans. Sometimes I keep little lists of all the sites I’ve visited.

However, there are a few things lacking:

- UNESCO stopped publishing editions of this book as paper books, and mine is out-of-date
- New sites get added frequently, at least every year
- Information about the sites is scattered and not always inspiring:
  - The official UNESCO write-ups in the book and on their site: yawn. Writing is dull and photos are often lacking or likewise not amazing.
  - There is Wikipedia information about the sites but it’s scattered across a lot of articles and not easy to see at a glance
  - UNESCO’s own site is wretched to navigate
- I think it would be inspiring to be able to be able to track and _share_ online the sites I’ve visited, like a travel log!

## What I’d like to build: MVP

I’d like to build a web app that, in its initial MVP:

1. Shows a well-organized list of all current UNESCO sites, organized geographically
2. Lets me mark which sites I’ve visited
3. Can generate a shareable link representing the set of sites I’ve visited

In its first simple incarnation, a shareable link could be generated based on a hash of the visited sites (or similar), obviating the need for data persistence or users/auth. However, further phases will involve these.

## Future Features

Keep these in mind as we shape how we want to build the MVP. These are the kinds of things I’d like to extend this to do.

- Ability to persist and later update visited sites. This will require data persistence and some sort of auth/provider integration. I don’t have strong opinions on the stack for this.
  - Sharing/privacy controls
- Showing/generating a map-based view of all visited sites.
- More metadata around “I’ve visited this site.” Dates, number of visits, quality of visits (the latter idea arises from something I run into when I’m trying to quantify how many sites I’ve visited. Sometimes I feel like a visit “doesn’t count” because, say, I never went _inside_ the Tower of London).
- Ability to mark a site as “want to visit”
- Filtering and sorting of sites
- Ability for me to add my own content or photos about sites (far out, possibly ability for users to upload shared photos or notes about sites).

## Stack Basics

- TypeScript + React
- Tailwind 4 + basic design tokens from my site lyza.com
- `shadcn/ui`. When building UI components, check to see if there is a relevant `shadcn/ui` primitive that can be vendored in. Always choose the `radix` version when there is a choice between `radix-ui` or `base-ui`.
- `vite` + `vitest`
- Basic, recommended `eslint` and `prettier` linting
- `TanStack Router` (Note: This will be the first time I've used it — I'm giving it a whirl)
- Will be deployed on Netlify

## Essential Conventions

- Be extremely mindful of licensing and sourcing, especially for any content related to UNESCO sites
- As we scaffold, let’s add AGENTS.md and other context so that following agents can build in the way we’d want them to
- When in doubt, ask for my input
- Code craft is of extremely high value to me. It’s more important that we get it right, and make it extensible and maintainable, than going fast.
- Output plan docs as markdown to the `docs/plans` directory.
- Unit tests for everything but presentational or vendored components.
- Make sure to always use the `radix-ui` variant of `shadcn/ui` components, when relevant.
