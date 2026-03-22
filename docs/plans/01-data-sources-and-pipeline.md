# Step 1 research: UNESCO site data sources, model, and fetch pipeline

## Purpose

Establish where UNESCO World Heritage Site data comes from, how it
is modeled in the app, and how a fetch script keeps external data
fresh without stomping on local/custom metadata. This document is
a research and design reference; it precedes any implementation
work.

## Context

The MVP needs a complete list of all current UNESCO World Heritage
Sites (currently ~1,248) with enough metadata to display a
well-organized, geographically sorted list. The official UNESCO
data is a solid foundation but is sparse — short descriptions are
dry and images are limited. Enriching that data with Wikipedia
content (summaries, thumbnails) makes the list more inspiring and
browsable.

Looking ahead, the app will also need a place for *custom*
per-site metadata: visit dates, personal notes, photos, "want to
visit" flags, and other user-contributed content. That local data
must survive when the external fetch script is re-run.

---

## Data sources

### 1. UNESCO DataHub API (bedrock)

| Detail        | Value                                                    |
| ------------- | -------------------------------------------------------- |
| Endpoint      | `https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records` |
| License       | CC BY-SA 4.0                                             |
| Record count  | ~1,248 (annual updates after World Heritage Committee)   |
| Platform      | Opendatasoft                                             |
| Auth required | No                                                       |

**Available fields** (English subset — multilingual names and
descriptions also available in FR, ES, RU, AR, ZH):

- `name_en` — official English site name
- `short_description_en` — one-paragraph summary
- `description_en` — longer write-up
- `justification_en` — inscription justification
- `date_inscribed` — year of inscription
- `category` — Cultural / Natural / Mixed
- `cultural_criteria`, `natural_criteria` — Roman-numeral lists
- `states_names`, `iso_codes` — country names and ISO codes
- `region`, `region_code` — UNESCO region
- `area_hectares` — site area
- `danger` / `danger_list` — current danger status
- `transboundary` — whether site spans borders
- `main_image_url`, `main_image_author`,
  `main_image_copyright` — primary image with attribution
- Point geometry (lat/lon)

**Pagination**: supports `limit` (max 100) and `offset`. Fetching
all records requires ~13 paginated requests.

**Quirks and notes**:

- The dataset identifier field naming is unclear from
  documentation alone. The dataset appears to use a composite
  key; the `id_no` or `unique_number` field names seen in older
  API versions may or may not be present in v2.1. The fetch
  script should discover the actual identifier on first run and
  log it.
- The UNESCO site ID is the key that maps to Wikidata property
  P757, so identifying it correctly is critical.

### 2. Wikidata SPARQL (bridge layer)

| Detail        | Value                                          |
| ------------- | ---------------------------------------------- |
| Endpoint      | `https://query.wikidata.org/sparql`            |
| License       | CC0 (public domain)                            |
| Auth required | No (but a polite `User-Agent` is expected)     |

Wikidata property **P757** ("World Heritage Site ID") stores the
UNESCO identifier for each site. This is the bridge between
UNESCO's data and the wider Wikimedia ecosystem.

A single SPARQL query fetches the full mapping:

```sparql
SELECT ?item ?itemLabel ?whsId ?article WHERE {
  ?item wdt:P757 ?whsId .
  OPTIONAL {
    ?article schema:about ?item ;
             schema:isPartOf <https://en.wikipedia.org/> .
  }
  SERVICE wikibase:label {
    bd:serviceParam wikibase:language "en" .
  }
}
```

This returns, for each site:

- **Wikidata QID** (e.g. `Q62378` for Tower of London)
- **UNESCO site ID** (the P757 value, e.g. `488`)
- **English Wikipedia article URL** (if one exists)
- **Label** (English name from Wikidata)

Confirmed working — the query returns ~1,200+ results in a single
request, taking a few seconds. This neatly sidesteps the
complexity of Wikidata's broader RDF/ontology landscape.

### 3. Wikipedia REST API (enrichment)

| Detail        | Value                                                   |
| ------------- | ------------------------------------------------------- |
| Endpoint      | `https://en.wikipedia.org/api/rest_v1/page/summary/{title}` |
| License       | CC BY-SA 4.0                                            |
| Auth required | No (but `User-Agent` header is **required**)            |
| Rate limits   | 200 req/s for good-faith clients with `User-Agent`      |

For each site that has an English Wikipedia article (most of
them), this endpoint returns:

- `extract` — plain-text introductory paragraph
- `extract_html` — HTML version of the same
- `thumbnail` — `{ source, width, height }` for a thumbnail image
- `originalimage` — full-resolution image
- `coordinates` — `{ lat, lon }` (often more precise than UNESCO)
- `description` — short tagline (e.g. "Castle in London,
  England")
- `wikibase_item` — Wikidata QID (useful for cross-referencing)

Example response shape (Tower of London):

```json
{
  "title": "Tower of London",
  "extract": "The Tower of London, officially His Majesty's...",
  "thumbnail": {
    "source": "https://upload.wikimedia.org/...330px-Tower_of_London....jpg",
    "width": 330,
    "height": 214
  },
  "coordinates": { "lat": 51.50805556, "lon": -0.07611111 },
  "description": "Castle in London, England",
  "wikibase_item": "Q62378"
}
```

**Rate limiting strategy**: With ~1,200 sites, even a conservative
100 ms delay between requests completes in ~2 minutes. The script
should respect Wikimedia's guidelines by including a descriptive
`User-Agent` header.

**Important note on the Wikipedia REST API**: The Wikimedia
Foundation has announced that the Core REST API at
`api.wikimedia.org` will be gradually deprecated starting July
2026. The per-project REST API at
`en.wikipedia.org/api/rest_v1/` (which is what we use) is the
MediaWiki REST API and is the recommended path forward.

### 4. Sources considered but not recommended for MVP

- **World Heritage Explorer** (`worldheritageexplorer.org`):
  Independent CC BY-SA 4.0 project that aggregates UNESCO +
  Wikimedia data. Useful as a reference but has no API; data
  would need scraping.
- **`eprendergast/unesco-api`** (GitHub): Small open-source
  project (14 stars) wrapping UNESCO data. Not actively
  maintained; not worth the dependency.
- **GeoNue**: Provides shapefiles and GML. Overkill for the
  MVP; useful later if we want polygon boundaries for map
  views.

---

## Licensing summary

| Source             | License      | Attribution required | Notes                        |
| ------------------ | ------------ | -------------------- | ---------------------------- |
| UNESCO DataHub     | CC BY-SA 4.0 | Yes                  | Attribute UNESCO             |
| Wikidata           | CC0          | No (but courteous)   | Public domain                |
| Wikipedia text     | CC BY-SA 4.0 | Yes                  | Attribute Wikipedia/authors  |
| Wikipedia images   | Varies       | Check per image      | Thumbnails often CC BY-SA    |

The app should include a visible attribution section crediting
UNESCO and Wikipedia as data sources.

---

## Data model

### Design principles

1. **Single stable identifier**: Every site is keyed by its
   UNESCO site ID (the P757 value). This is the join key across
   all data sources.
2. **Provenance clarity**: The TypeScript types should make it
   obvious which fields come from which source.
3. **Local data is sacred**: Fields added locally must never be
   overwritten by the fetch script.
4. **Extensible for future phases**: The model should accommodate
   visit tracking, personal notes, and user-uploaded content
   without restructuring.

### Proposed TypeScript types (`src/types/site.ts`)

```typescript
/**
 * Core site data sourced from the UNESCO DataHub API.
 */
export interface UnescoSourceData {
  name: string;
  shortDescription: string;
  dateInscribed: number;
  category: "Cultural" | "Natural" | "Mixed";
  criteria: string[];
  countries: string[];
  isoCodes: string[];
  region: string;
  coordinates?: { lat: number; lon: number };
  areaHectares?: number;
  isInDanger: boolean;
  isTransboundary: boolean;
  imageUrl?: string;
  imageAuthor?: string;
  imageCopyright?: string;
}

/**
 * Enrichment data sourced from Wikipedia/Wikidata.
 */
export interface WikipediaEnrichment {
  wikidataId?: string;
  wikipediaUrl?: string;
  wikipediaExtract?: string;
  wikipediaDescription?: string;
  wikipediaThumbnailUrl?: string;
}

/**
 * A fully-assembled UNESCO World Heritage Site record.
 * Keyed by `id` (the UNESCO site ID / Wikidata P757 value).
 */
export interface Site {
  id: string;
  unesco: UnescoSourceData;
  wikipedia: WikipediaEnrichment;
}

/**
 * Local per-site overrides and custom metadata. Any field
 * here takes precedence over generated data when the app
 * merges layers. Only the fields present are applied.
 */
export interface LocalSiteOverride {
  unesco?: Partial<UnescoSourceData>;
  wikipedia?: Partial<WikipediaEnrichment>;
}

/**
 * Shape of the generated JSON file
 * (`src/data/sites.generated.json`).
 */
export type GeneratedSiteData = Record<string, Site>;

/**
 * Shape of the local overrides file
 * (`src/data/sites.local.json`).
 */
export type LocalSiteOverrides = Record<
  string,
  LocalSiteOverride
>;
```

Why nest under `unesco` and `wikipedia` rather than flattening?

- Makes provenance unambiguous — you always know where a field
  came from.
- Avoids name collisions (both sources have `description`,
  `coordinates`, `image` fields).
- Makes the merge logic straightforward: deep-merge at the
  `unesco` / `wikipedia` key level.

### JSON file layout (`src/data/`)

```
src/data/
  sites.generated.json   # Written by fetch script. Committed
                         # to git so the app works without
                         # running the script.
  sites.local.json       # Hand-edited overrides. Never touched
                         # by the fetch script. Committed to git.
```

**`sites.generated.json`** contains a `Record<string, Site>`
keyed by UNESCO site ID:

```json
{
  "488": {
    "id": "488",
    "unesco": {
      "name": "Tower of London",
      "shortDescription": "...",
      "dateInscribed": 1988,
      "category": "Cultural",
      "criteria": ["ii", "iv"],
      "countries": ["United Kingdom of Great Britain and Northern Ireland"],
      "isoCodes": ["GB"],
      "region": "Europe and North America",
      "coordinates": { "lat": 51.5081, "lon": -0.0761 },
      "isInDanger": false,
      "isTransboundary": false,
      "imageUrl": "https://whc.unesco.org/uploads/...",
      "imageAuthor": "...",
      "imageCopyright": "..."
    },
    "wikipedia": {
      "wikidataId": "Q62378",
      "wikipediaUrl": "https://en.wikipedia.org/wiki/Tower_of_London",
      "wikipediaExtract": "The Tower of London, officially His Majesty's Royal Palace...",
      "wikipediaDescription": "Castle in London, England",
      "wikipediaThumbnailUrl": "https://upload.wikimedia.org/..."
    }
  }
}
```

**`sites.local.json`** contains sparse overrides keyed by the
same UNESCO site ID:

```json
{
  "488": {
    "unesco": {
      "shortDescription": "A better description I wrote myself."
    }
  }
}
```

### Merge strategy at runtime

The app provides a loader/utility that:

1. Imports `sites.generated.json` (the full dataset).
2. Imports `sites.local.json` (sparse overrides).
3. For each site ID present in local overrides, deep-merges the
   override onto the generated record (local wins).
4. Returns the merged `Record<string, Site>`.

This is a shallow-then-per-key merge: for a given site, each
top-level key (`unesco`, `wikipedia`) is spread with the local
override, so individual fields can be overridden without
replacing the entire sub-object.

```typescript
function mergeSiteData(
  generated: GeneratedSiteData,
  local: LocalSiteOverrides
): GeneratedSiteData {
  const merged = { ...generated };
  for (const [id, overrides] of Object.entries(local)) {
    if (!merged[id]) continue;
    merged[id] = {
      ...merged[id],
      unesco: { ...merged[id].unesco, ...overrides.unesco },
      wikipedia: {
        ...merged[id].wikipedia,
        ...overrides.wikipedia,
      },
    };
  }
  return merged;
}
```

---

## Fetch script design

### Overview

A Node-compatible TypeScript script at
`scripts/fetch-site-data.ts`, runnable via an npm script
(`npm run fetch-data`). It fetches from three external sources,
merges the results, and writes
`src/data/sites.generated.json`.

It **never reads or writes** `sites.local.json`.

### Execution phases

```
Phase 1          Phase 2            Phase 3           Output
UNESCO API  -->  Wikidata SPARQL -> Wikipedia REST -> Merge & write
(~13 pages)      (1 query)          (~1,200 reqs)     sites.generated.json
```

#### Phase 1: Fetch UNESCO DataHub records

```
GET https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records
    ?limit=100&offset={n}
    &select=name_en,short_description_en,date_inscribed,
            category,cultural_criteria,natural_criteria,
            states_names,iso_codes,region,area_hectares,
            danger,transboundary,main_image_url,
            main_image_author,main_image_copyright
```

Paginate with `offset` in increments of 100 until all records
are fetched. The response includes a `total_count` field.

Parse each record into the `UnescoSourceData` shape. Extract the
UNESCO site identifier from the record (field name to be confirmed
on first integration — likely exposed as a record field or
derivable from `id_no`).

#### Phase 2: Fetch Wikidata bridge

```
GET https://query.wikidata.org/sparql?format=json&query=...
```

Using the SPARQL query from the data sources section above.
Returns all UNESCO sites with their Wikidata QID and English
Wikipedia article URL.

Build a lookup map: `Map<unescoSiteId, { wikidataId, wikipediaUrl }>`.

#### Phase 3: Fetch Wikipedia summaries

For each site that has a `wikipediaUrl` from Phase 2:

```
GET https://en.wikipedia.org/api/rest_v1/page/summary/{title}
```

Extract the article title from the URL (last path segment,
URL-encoded). Fetch with a descriptive `User-Agent` header.

Rate limit: 100 ms minimum between requests (~2 min total).

Extract: `extract`, `thumbnail.source`, `description`,
`wikibase_item`.

#### Merge and write

1. Start with UNESCO records keyed by site ID.
2. For each site, attach the matching Wikidata/Wikipedia data
   from Phases 2 and 3.
3. Write the full `Record<string, Site>` to
   `src/data/sites.generated.json`.
4. Log summary stats: total sites, sites with Wikipedia data,
   sites missing Wikipedia data, sites in danger, etc.

### Intermediate caching

To support partial runs and avoid hammering APIs during
development:

- Phase 1 output is cached to
  `scripts/.cache/unesco-raw.json`.
- Phase 2 output is cached to
  `scripts/.cache/wikidata-bridge.json`.
- Phase 3 output is cached to
  `scripts/.cache/wikipedia-summaries.json`.

Each cache file stores a timestamp. The script accepts a
`--no-cache` flag to force a full re-fetch. Without the flag,
cached data younger than 24 hours is reused.

The `.cache/` directory should be gitignored.

### Error handling

- **UNESCO API failure**: Fatal — log and exit. We cannot
  produce useful output without the bedrock data.
- **Wikidata SPARQL failure**: Non-fatal — log a warning and
  continue. Sites will simply lack Wikipedia enrichment.
- **Individual Wikipedia fetch failure**: Non-fatal — log the
  failing title and continue. The site's `wikipedia` fields
  will be empty/partial.

### npm script

Add to `package.json`:

```json
{
  "scripts": {
    "fetch-data": "npx tsx scripts/fetch-site-data.ts"
  }
}
```

The script uses `tsx` for TypeScript execution without a
separate compile step. `tsx` should be added as a dev
dependency.

---

## Open questions

1. **UNESCO site ID field name**: The exact field name in the
   v2.1 API response needs to be confirmed by inspecting an
   actual response. The script's Phase 1 should log all
   available fields on first run to identify it.

2. **Commit generated data or gitignore it?** Committing
   `sites.generated.json` means the app works immediately after
   clone without running the fetch script. The file will be
   large (~2-4 MB) but manageable. **Recommendation: commit
   it**, with a comment in the file header or a companion
   `.md` noting it is auto-generated.

3. **Wikipedia image licensing**: Thumbnail URLs from the
   Wikipedia summary API typically point to Wikimedia Commons
   images, which have varied licenses. For the MVP, displaying
   thumbnails with a link back to the Wikipedia article is
   likely acceptable under fair use / CC BY-SA, but this should
   be reviewed before any commercial use.

4. **Multilingual support**: The UNESCO API provides names and
   descriptions in six languages. The MVP is English-only, but
   the data model could store multilingual names as an optional
   extension later. For now, we only fetch `*_en` fields.

5. **How often to re-fetch?** UNESCO updates the list annually
   (after the World Heritage Committee meets, usually in
   June/July). A reasonable cadence is to re-run the fetch
   script once or twice a year. The script is manual, not
   automated.

---

## Future considerations

- **Visit tracking data**: When the app adds visit marking, that
  data will live in a separate layer (likely persisted via URL
  hash for MVP, then a backend later). It should not be part of
  `sites.local.json`, which is for *content* overrides.
- **Map view**: UNESCO coordinates are sufficient for map pins.
  Wikipedia coordinates can serve as a fallback or override.
  GeoNue shapefiles could provide polygon boundaries later.
- **User-contributed content**: Photos, notes, and ratings will
  need their own data model and persistence layer, well beyond
  the static JSON approach. The per-site ID keying makes this
  straightforward to add.
- **Incremental Wikipedia updates**: A future enhancement could
  track which Wikipedia summaries have changed since last fetch
  (via the `revision` field in the API response) and only
  re-fetch those.
