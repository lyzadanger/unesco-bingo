# Step 2: UI to show UNESCO sites

## Purpose

Build the presentational UI to display all UNESCO World Heritage Sites
on the app's entry page (`/` and `/sites`). Sites are grouped by
region and country in nested collapsible sections. This step is
presentation-only -- filtering, sorting, and visit-marking come later.

---

## Data flow

```
sites.generated.json + sites.local.json
        |
        v
  mergeSiteData()          (existing, src/data/merge-site-data.ts)
        |
        v
  Record<string, Site>     (flat map)
        |
        v
  Object.values()
        |
        v
  groupSitesByRegionAndCountry()   (new, src/lib/group-sites.ts)
        |
        v
  RegionGroupData[]        (nested structure for accordion rendering)
```

The static JSON import is fine for MVP (~1,248 sites). Vite bundles it
at build time. All regions start collapsed, so Radix Accordion's
default behavior of unmounting collapsed content keeps initial render
cheap. Images use native `loading="lazy"`.

---

## New types

Add to `src/types/site.ts`:

```typescript
/** A site placed in a specific country context
 * (for grouped display). */
export interface SiteRowData {
  site: Site;
  /** The country this row appears under
   * (relevant for transboundary sites). */
  countryContext: string;
}

export interface CountryGroupData {
  country: string;
  sites: SiteRowData[];
}

export interface RegionGroupData {
  region: string;
  countries: CountryGroupData[];
  /** Count of unique sites in the region
   * (transboundary sites counted once). */
  uniqueSiteCount: number;
}
```

These are intentionally separate from the core `Site` type -- they
represent a specific view concern (grouped display) and will coexist
with a future flat-list view.

---

## Data transformation: `src/lib/group-sites.ts`

New pure function:

```typescript
function groupSitesByRegionAndCountry(
  sites: Site[]
): RegionGroupData[];
```

Algorithm:

1. For each site, for each country in `site.unesco.countries`, insert
   into a `Map<region, Map<country, SiteRowData[]>>`.
2. Sort regions alphabetically.
3. Within each region, sort countries alphabetically.
4. Within each country, sort sites alphabetically by
   `site.unesco.name`.
5. Compute `uniqueSiteCount` per region by collecting unique site IDs
   across all that region's countries.

Transboundary handling: a site with
`countries: ["Poland", "Belarus"]` and
`region: "Europe and North America"` produces one `SiteRowData`
entry under Poland and another under Belarus, both within the same
region. The region's `uniqueSiteCount` counts it once.

Unit tests in `src/lib/group-sites.test.ts` covering:
single-country sites, transboundary sites, multiple regions,
alphabetical ordering, unique count accuracy.

---

## Criteria display helper: `src/lib/criteria.ts`

The data encodes UNESCO selection criteria as `"c1"`..`"c6"`
(Cultural) and `"n7"`..`"n10"` (Natural). For badge display, map
these to their traditional Roman-numeral labels:

```typescript
const CRITERIA_LABELS: Record<string, string> = {
  c1: "(i)", c2: "(ii)", c3: "(iii)",
  c4: "(iv)", c5: "(v)", c6: "(vi)",
  n7: "(vii)", n8: "(viii)", n9: "(ix)", n10: "(x)",
};

function getCriterionLabel(code: string): string;
function getCriterionType(
  code: string
): "cultural" | "natural";
```

Unit tests in `src/lib/criteria.test.ts`.

---

## shadcn/ui primitives to vendor

Vendor these using the CLI (`npx shadcn@latest add`), always
selecting the **radix** variant. They land in
`src/components/ui/primitives/`.

- **Accordion** -- Collapsible region and country groups
- **Badge** -- Site category and criteria badges

This will also pull in required `@radix-ui/*` dependencies
automatically.

---

## Component structure

### Architecture principles

- **Presentational components** receive data via props, own no
  data-fetching or app-level state. They live in
  `src/components/patterns/`.
- **View components** orchestrate data loading and page layout.
  They live in `src/views/`.
- shadcn/ui primitives in `src/components/ui/primitives/` are used
  as building blocks but not re-exported or wrapped unnecessarily.

### Component tree

```
SitesView                         (src/views/SitesView.tsx)
 |-- Page heading + intro
 |-- <SiteDirectory>              (src/components/patterns/SiteDirectory.tsx)
 |    |-- <Accordion>             (region-level, type="multiple", all collapsed)
 |    |    |-- <RegionGroup>      (src/components/patterns/RegionGroup.tsx)
 |    |    |    |-- AccordionItem trigger: region name + unique site count
 |    |    |    |-- AccordionContent:
 |    |    |    |    |-- <Accordion>   (country-level, type="multiple",
 |    |    |    |    |                  defaultValue=all country keys)
 |    |    |    |    |    |-- <CountryGroup>  (src/components/patterns/CountryGroup.tsx)
 |    |    |    |    |    |    |-- AccordionItem trigger: country name + site count
 |    |    |    |    |    |    |-- AccordionContent:
 |    |    |    |    |    |    |    |-- <SiteRow>   (one per SiteRowData)
 |    |    |    |    |    |    |    |-- <SiteRow>
 |    |    |    |    |    |-- <CountryGroup>
 |    |    |-- <RegionGroup>
 |-- <Attribution>                (src/components/patterns/Attribution.tsx)
```

### Accordion expand behavior

- **Region level:** `type="multiple"`, `defaultValue={[]}` -- all
  collapsed initially.
- **Country level (within each region):** `type="multiple"`,
  `defaultValue` set to all country keys for that region. Since
  Radix Accordion unmounts collapsed content by default, the
  country accordion only mounts when its parent region expands --
  at which point `defaultValue` causes all countries to open.
  Countries are individually collapsible after that.

### Component details

#### `SitesView` (view)

- **Path:** `src/views/SitesView.tsx`
- **Role:** Page-level orchestrator. Imports JSON data, calls
  `mergeSiteData`, calls `groupSitesByRegionAndCountry`, renders
  page shell.
- **Renders:** Page heading (Playfair Display SC, pank color),
  brief intro, `<SiteDirectory>`, `<Attribution>`.
- **No local state** beyond what the accordions manage internally.

#### `SiteDirectory` (pattern)

- **Path:** `src/components/patterns/SiteDirectory.tsx`
- **Props:** `groups: RegionGroupData[]`
- **Role:** Renders the top-level region `<Accordion>` and maps
  over regions to produce `<RegionGroup>` items.
- **Presentational only.**

#### `RegionGroup` (pattern)

- **Path:** `src/components/patterns/RegionGroup.tsx`
- **Props:** `region: RegionGroupData`
- **Role:** Single `<AccordionItem>` for one region. Trigger shows
  region name and unique site count. Content renders a nested
  country-level `<Accordion>` with `<CountryGroup>` items.

#### `CountryGroup` (pattern)

- **Path:** `src/components/patterns/CountryGroup.tsx`
- **Props:** `country: CountryGroupData`
- **Role:** Single `<AccordionItem>` for one country. Trigger shows
  country name and site count. Content renders `<SiteRow>` for
  each site.

#### `SiteRow` (pattern)

- **Path:** `src/components/patterns/SiteRow.tsx`
- **Props:** `row: SiteRowData`
- **Role:** A single site summary rendered as a horizontal flex
  row. Easy to scan, not a card.
- **Layout (left to right):**
  1. `<SiteThumbnail>` -- small square Wikipedia thumbnail
     (or placeholder).
  2. Main content area:
     - Site name (will become a link to `/sites/:id` in a later
       phase, but render as plain text for now).
     - Country list (useful for transboundary sites to show all
       countries even when viewing under one).
     - Year inscribed.
  3. Badge cluster: `<CategoryBadge>` + `<CriteriaBadge>` items.
- Uses `loading="lazy"` on the thumbnail `<img>`.

#### `SiteThumbnail` (pattern)

- **Path:** `src/components/patterns/SiteThumbnail.tsx`
- **Props:** `src?: string; alt: string`
- **Role:** Renders a small, fixed-size thumbnail image. Falls back
  to a neutral placeholder (CSS background or inline SVG icon) when
  `src` is undefined.

#### `CategoryBadge` (pattern)

- **Path:** `src/components/patterns/CategoryBadge.tsx`
- **Props:** `category: "Cultural" | "Natural" | "Mixed"`
- **Role:** Renders a shadcn `<Badge>` with distinct color per
  category.
  - Cultural: violet accent
  - Natural: teal accent
  - Mixed: amber accent

#### `CriteriaBadge` (pattern)

- **Path:** `src/components/patterns/CriteriaBadge.tsx`
- **Props:** `code: string` (e.g. `"c2"`)
- **Role:** Renders a small shadcn `<Badge>` variant="outline"
  showing the Roman-numeral label, e.g. "(ii)". Uses a subtler
  style than the category badge.

#### `Attribution` (pattern)

- **Path:** `src/components/patterns/Attribution.tsx`
- **Role:** Renders a footer section crediting data sources. Text
  along the lines of: "Site data from UNESCO World Heritage List
  (CC BY-SA 4.0). Supplementary content from Wikipedia
  (CC BY-SA 3.0)." Links to source URLs.

---

## Routing changes

In `src/router.tsx`:

1. Add a new `/sites` route pointing to `SitesView`.
2. Change the `/` index route to also render `SitesView` (replacing
   current `Home`).
3. The existing `Home` component can remain in the codebase for now
   but will not be routed to. (It can be repurposed later when `/`
   becomes a distinct landing page.)

---

## Directory structure after implementation

```
src/
  components/
    ui/
      primitives/
        accordion.tsx        # vendored shadcn/ui (radix)
        badge.tsx            # vendored shadcn/ui (radix)
    patterns/
      SiteDirectory.tsx
      RegionGroup.tsx
      CountryGroup.tsx
      SiteRow.tsx
      SiteThumbnail.tsx
      CategoryBadge.tsx
      CriteriaBadge.tsx
      Attribution.tsx
  lib/
    group-sites.ts
    group-sites.test.ts
    criteria.ts
    criteria.test.ts
  views/
    SitesView.tsx
    Home.tsx               # existing, now unused by routes
    Home.test.tsx          # existing
  types/
    site.ts                # extended with grouped-display types
```

---

## Styling notes

- Page max-width: `max-w-4xl` (slightly wider than current
  `max-w-3xl` to accommodate row content).
- Heading: Playfair Display SC (`font-display-sc`), pank color.
- Accordion triggers: `font-display` for region/country names;
  stone palette for text.
- Site name in rows: `font-display` at a smaller size, link-colored
  (`sky-800`) to hint at future linking.
- Thumbnail: fixed ~48x48px square, rounded, `object-cover`.
- Badges: small text, rounded-full. Category badges use accent
  colors; criteria badges use outline variant with stone border.
- Row spacing: comfortable vertical rhythm with a subtle bottom
  border between rows for scannability.

---

## What is NOT in scope

- Filtering, sorting, or search UI.
- Visit-marking or any interactivity beyond accordion
  expand/collapse.
- The `/sites/:id` detail route (site names will be plain text,
  not links, for now).
- Virtualized rendering (not needed at this scale with lazy
  mounting).
- Tests for presentational components (per project convention).

---

## Implementation order

1. Vendor shadcn/ui primitives (Accordion, Badge).
2. Add grouped-display types to `src/types/site.ts`.
3. Build `src/lib/criteria.ts` + tests.
4. Build `src/lib/group-sites.ts` + tests.
5. Build presentational components bottom-up: `SiteThumbnail`,
   `CategoryBadge`, `CriteriaBadge`, `SiteRow`, `CountryGroup`,
   `RegionGroup`, `SiteDirectory`, `Attribution`.
6. Build `SitesView`.
7. Update routes in `src/router.tsx`.
8. Verify in browser, adjust styling.
