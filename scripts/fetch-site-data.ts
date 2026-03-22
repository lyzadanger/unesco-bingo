/**
 * Fetch script for UNESCO World Heritage Site data.
 *
 * Three-phase pipeline:
 *   Phase 1: UNESCO DataHub API (bedrock data)
 *   Phase 2: Wikidata SPARQL (bridge to Wikipedia)
 *   Phase 3: Wikipedia REST API (enrichment)
 *
 * Output: src/data/sites.generated.json
 *
 * Usage:
 *   npm run fetch-data            # uses cache if < 24h old
 *   npm run fetch-data -- --no-cache  # force full re-fetch
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = resolve(__dirname, "..");
const CACHE_DIR = resolve(__dirname, ".cache");
const OUTPUT_PATH = resolve(PROJECT_ROOT, "src/data/sites.generated.json");

const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours
const WIKIPEDIA_DELAY_MS = 100;

const USER_AGENT =
  "unesco-bingo/0.1 (https://github.com/user/unesco-bingo; " +
  "educational project) fetch-site-data-script";

const NO_CACHE = process.argv.includes("--no-cache");

// ─── Types (script-local, not shared with the app) ──────

interface UnescoApiRecord {
  [key: string]: unknown;
}

interface UnescoApiResponse {
  total_count: number;
  results: UnescoApiRecord[];
}

interface WikidataBridgeEntry {
  wikidataId: string;
  wikipediaUrl?: string;
  label: string;
}

interface WikipediaSummary {
  wikipediaExtract?: string;
  wikipediaDescription?: string;
  wikipediaThumbnailUrl?: string;
}

interface SiteUnescoData {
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

interface SiteRecord {
  id: string;
  unesco: SiteUnescoData;
  wikipedia: {
    wikidataId?: string;
    wikipediaUrl?: string;
    wikipediaExtract?: string;
    wikipediaDescription?: string;
    wikipediaThumbnailUrl?: string;
  };
}

// ─── Cache helpers ──────────────────────────────────────

interface CacheEnvelope<T> {
  timestamp: number;
  data: T;
}

function ensureCacheDir(): void {
  if (!existsSync(CACHE_DIR)) {
    mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function readCache<T>(filename: string): T | null {
  if (NO_CACHE) return null;

  const path = resolve(CACHE_DIR, filename);
  if (!existsSync(path)) return null;

  try {
    const raw = readFileSync(path, "utf-8");
    const envelope = JSON.parse(raw) as CacheEnvelope<T>;
    const age = Date.now() - envelope.timestamp;

    if (age > CACHE_MAX_AGE_MS) {
      console.log(`  Cache expired: ${filename} (${Math.round(age / 3600000)}h old)`);
      return null;
    }

    console.log(`  Using cached: ${filename} (${Math.round(age / 60000)}min old)`);
    return envelope.data;
  } catch {
    return null;
  }
}

function writeCache<T>(filename: string, data: T): void {
  ensureCacheDir();
  const envelope: CacheEnvelope<T> = {
    timestamp: Date.now(),
    data,
  };
  writeFileSync(
    resolve(CACHE_DIR, filename),
    JSON.stringify(envelope),
    "utf-8",
  );
}

// ─── Fetch helpers ──────────────────────────────────────

async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
      ...headers,
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const secs = Math.floor(ms / 1000);
  if (secs < 60) return `${secs}s`;
  const mins = Math.floor(secs / 60);
  const remainSecs = secs % 60;
  return `${mins}m ${remainSecs}s`;
}

function progressBar(done: number, total: number, width = 30): string {
  const fraction = total > 0 ? done / total : 0;
  const filled = Math.round(width * fraction);
  const empty = width - filled;
  const pct = Math.round(fraction * 100);
  return `[${"█".repeat(filled)}${"░".repeat(empty)}] ${pct}%`;
}

// ─── Phase 1: UNESCO DataHub API ────────────────────────

const UNESCO_API_BASE =
  "https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records";

const UNESCO_SELECT_FIELDS = [
  "id_no",
  "name_en",
  "short_description_en",
  "date_inscribed",
  "category",
  "cultural_criteria",
  "natural_criteria",
  "states_names",
  "iso_codes",
  "region",
  "area_hectares",
  "danger",
  "transboundary",
  "main_image_url",
  "main_image_author",
  "main_image_copyright",
].join(",");

/**
 * The UNESCO API returns criteria as comma-separated
 * strings like "c3, c4" (cultural) or "n9" (natural),
 * not the Roman-numeral format "(iii)(iv)".
 */
function parseCriteria(cultural: string | null, natural: string | null): string[] {
  const criteria: string[] = [];

  for (const raw of [cultural, natural]) {
    if (!raw) continue;
    const tokens = raw.split(",").map((s) => s.trim().toLowerCase());
    criteria.push(...tokens.filter(Boolean));
  }

  return criteria;
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (value == null) return fallback;
  return fallback;
}

function parseBooleanString(value: unknown): boolean {
  return asString(value).toLowerCase() === "true";
}

function parseCategory(raw: unknown): "Cultural" | "Natural" | "Mixed" {
  const s = asString(raw).toLowerCase();
  if (s.includes("mixed")) return "Mixed";
  if (s.includes("natural")) return "Natural";
  return "Cultural";
}

function parseUnescoRecord(
  record: UnescoApiRecord,
): { id: string; data: SiteUnescoData } | null {
  const idNo = record["id_no"];
  if (idNo == null) {
    console.warn("  ⚠ Record missing id_no, skipping:", record["name_en"] ?? "(unnamed)");
    return null;
  }

  const id = asString(idNo);

  const lat = record["latitude"] ?? record["lat"];
  const lon = record["longitude"] ?? record["lon"] ?? record["lng"];

  let coordinates: { lat: number; lon: number } | undefined;
  if (lat != null && lon != null) {
    coordinates = { lat: Number(lat), lon: Number(lon) };
  }

  const area = record["area_hectares"];

  const data: SiteUnescoData = {
    name: asString(record["name_en"]),
    shortDescription: asString(record["short_description_en"]),
    dateInscribed: Number(record["date_inscribed"] ?? 0),
    category: parseCategory(record["category"]),
    criteria: parseCriteria(
      asString(record["cultural_criteria"]) || null,
      asString(record["natural_criteria"]) || null,
    ),
    countries: asString(record["states_names"])
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    isoCodes: asString(record["iso_codes"])
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    region: asString(record["region"]),
    coordinates,
    areaHectares: area != null ? Number(area) : undefined,
    isInDanger: parseBooleanString(record["danger"]),
    isTransboundary: parseBooleanString(record["transboundary"]),
    imageUrl: asString(record["main_image_url"]) || undefined,
    imageAuthor: asString(record["main_image_author"]) || undefined,
    imageCopyright: asString(record["main_image_copyright"]) || undefined,
  };

  return { id, data };
}

async function fetchUnescoData(): Promise<Map<string, SiteUnescoData>> {
  console.log("\n📦 Phase 1: Fetching UNESCO DataHub records...");

  const cached = readCache<Array<{ id: string; data: SiteUnescoData }>>("unesco-raw.json");
  if (cached) {
    const map = new Map<string, SiteUnescoData>();
    for (const entry of cached) {
      map.set(entry.id, entry.data);
    }
    console.log(`  Loaded ${map.size} sites from cache.`);
    return map;
  }

  const allRecords: UnescoApiRecord[] = [];
  let offset = 0;
  const limit = 100;
  let totalCount = Infinity;
  let loggedFields = false;
  const phase1Start = Date.now();

  while (offset < totalCount) {
    const url = `${UNESCO_API_BASE}?limit=${limit}&offset=${offset}&select=${UNESCO_SELECT_FIELDS}`;
    const page = Math.floor(offset / limit) + 1;
    const totalPages = totalCount === Infinity ? "?" : Math.ceil(totalCount / limit);
    console.log(`  Page ${page}/${totalPages} (offset=${offset})...`);

    const response = await fetchJson<UnescoApiResponse>(url);
    totalCount = response.total_count;

    if (!loggedFields && response.results.length > 0) {
      const fields = Object.keys(response.results[0]!);
      console.log(`  Available fields: ${fields.join(", ")}`);
      console.log(`  Total records: ${totalCount}`);
      loggedFields = true;
    }

    allRecords.push(...response.results);
    offset += limit;
  }

  const sites = new Map<string, SiteUnescoData>();
  const cacheEntries: Array<{ id: string; data: SiteUnescoData }> = [];

  for (const record of allRecords) {
    const parsed = parseUnescoRecord(record);
    if (parsed) {
      sites.set(parsed.id, parsed.data);
      cacheEntries.push(parsed);
    }
  }

  writeCache("unesco-raw.json", cacheEntries);
  console.log(
    `  Done: ${sites.size} sites in ${formatDuration(Date.now() - phase1Start)}`,
  );
  return sites;
}

// ─── Phase 2: Wikidata SPARQL ───────────────────────────

const WIKIDATA_SPARQL_ENDPOINT = "https://query.wikidata.org/sparql";

const SPARQL_QUERY = `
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
`.trim();

interface WikidataSparqlResult {
  results: {
    bindings: Array<{
      item: { value: string };
      itemLabel: { value: string };
      whsId: { value: string };
      article?: { value: string };
    }>;
  };
}

async function fetchWikidataBridge(): Promise<Map<string, WikidataBridgeEntry>> {
  console.log("\n🔗 Phase 2: Fetching Wikidata bridge (SPARQL)...");

  const cached = readCache<Array<[string, WikidataBridgeEntry]>>("wikidata-bridge.json");
  if (cached) {
    const map = new Map(cached);
    console.log(`  Loaded ${map.size} mappings from cache.`);
    return map;
  }

  const phase2Start = Date.now();
  console.log("  Sending SPARQL query to Wikidata...");

  const url = `${WIKIDATA_SPARQL_ENDPOINT}?format=json&query=${encodeURIComponent(SPARQL_QUERY)}`;

  const response = await fetchJson<WikidataSparqlResult>(url, {
    Accept: "application/sparql-results+json",
  });

  console.log(
    `  Response received (${response.results.bindings.length} bindings). Parsing...`,
  );

  const bridge = new Map<string, WikidataBridgeEntry>();
  let withArticle = 0;

  for (const binding of response.results.bindings) {
    const whsId = binding.whsId.value;
    const qidUrl = binding.item.value;
    const qid = qidUrl.split("/").pop() ?? "";

    if (binding.article?.value) withArticle++;

    bridge.set(whsId, {
      wikidataId: qid,
      wikipediaUrl: binding.article?.value,
      label: binding.itemLabel.value,
    });
  }

  writeCache("wikidata-bridge.json", [...bridge.entries()]);
  console.log(
    `  Done: ${bridge.size} mappings (${withArticle} with Wikipedia articles) ` +
      `in ${formatDuration(Date.now() - phase2Start)}`,
  );
  return bridge;
}

// ─── Phase 3: Wikipedia REST API ────────────────────────

interface WikipediaApiSummary {
  extract?: string;
  description?: string;
  thumbnail?: { source: string; width: number; height: number };
  wikibase_item?: string;
}

function extractTitleFromUrl(url: string): string {
  const parts = url.split("/wiki/");
  return parts[parts.length - 1] ?? "";
}

async function fetchWikipediaSummaries(
  bridge: Map<string, WikidataBridgeEntry>,
): Promise<Map<string, WikipediaSummary>> {
  console.log("\n📖 Phase 3: Fetching Wikipedia summaries...");

  const cached = readCache<Array<[string, WikipediaSummary]>>("wikipedia-summaries.json");
  if (cached) {
    const map = new Map(cached);
    console.log(`  Loaded ${map.size} summaries from cache.`);
    return map;
  }

  const sitesWithWikipedia = [...bridge.entries()].filter(
    ([, entry]) => entry.wikipediaUrl,
  );

  const total = sitesWithWikipedia.length;
  const estimatedMs = total * (WIKIPEDIA_DELAY_MS + 50);
  console.log(
    `  ${total} sites have Wikipedia articles ` +
      `(of ${bridge.size} in bridge).`,
  );
  console.log(
    `  Estimated time: ~${formatDuration(estimatedMs)} ` +
      `(${WIKIPEDIA_DELAY_MS}ms delay between requests)`,
  );

  const summaries = new Map<string, WikipediaSummary>();
  let completed = 0;
  let failures = 0;
  const phase3Start = Date.now();
  const LOG_INTERVAL = 25;

  for (const [whsId, entry] of sitesWithWikipedia) {
    const title = extractTitleFromUrl(entry.wikipediaUrl!);
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`;

    try {
      const data = await fetchJson<WikipediaApiSummary>(url, {
        "User-Agent": USER_AGENT,
        "Api-User-Agent": USER_AGENT,
      });

      summaries.set(whsId, {
        wikipediaExtract: data.extract,
        wikipediaDescription: data.description,
        wikipediaThumbnailUrl: data.thumbnail?.source,
      });
    } catch (err) {
      failures++;
      console.warn(
        `  ⚠ Failed: "${title}" (site ${whsId}): ` +
          `${err instanceof Error ? err.message : String(err)}`,
      );
    }

    completed++;

    if (completed % LOG_INTERVAL === 0 || completed === total) {
      const elapsed = Date.now() - phase3Start;
      const avgMs = elapsed / completed;
      const remaining = (total - completed) * avgMs;
      console.log(
        `  ${progressBar(completed, total)}  ` +
          `${completed}/${total}  ` +
          `elapsed ${formatDuration(elapsed)}  ` +
          `eta ${formatDuration(Math.round(remaining))}` +
          `${failures > 0 ? `  (${failures} failed)` : ""}`,
      );
    }

    await sleep(WIKIPEDIA_DELAY_MS);
  }

  const totalElapsed = Date.now() - phase3Start;
  writeCache("wikipedia-summaries.json", [...summaries.entries()]);
  console.log(
    `  Done: ${summaries.size} summaries, ${failures} failures ` +
      `in ${formatDuration(totalElapsed)}`,
  );
  return summaries;
}

// ─── Merge and write ────────────────────────────────────

function assembleOutput(
  unescoData: Map<string, SiteUnescoData>,
  bridge: Map<string, WikidataBridgeEntry>,
  summaries: Map<string, WikipediaSummary>,
): Record<string, SiteRecord> {
  const output: Record<string, SiteRecord> = {};

  for (const [id, unesco] of unescoData) {
    const bridgeEntry = bridge.get(id);
    const summary = summaries.get(id);

    output[id] = {
      id,
      unesco,
      wikipedia: {
        wikidataId: bridgeEntry?.wikidataId,
        wikipediaUrl: bridgeEntry?.wikipediaUrl,
        wikipediaExtract: summary?.wikipediaExtract,
        wikipediaDescription: summary?.wikipediaDescription,
        wikipediaThumbnailUrl: summary?.wikipediaThumbnailUrl,
      },
    };
  }

  return output;
}

function logStats(
  output: Record<string, SiteRecord>,
  bridge: Map<string, WikidataBridgeEntry>,
): void {
  const sites = Object.values(output);
  const withWikipedia = sites.filter((s) => s.wikipedia.wikipediaUrl);
  const withThumbnail = sites.filter((s) => s.wikipedia.wikipediaThumbnailUrl);
  const inDanger = sites.filter((s) => s.unesco.isInDanger);
  const transboundary = sites.filter((s) => s.unesco.isTransboundary);

  const categories = { Cultural: 0, Natural: 0, Mixed: 0 };
  for (const site of sites) {
    categories[site.unesco.category]++;
  }

  const unmatchedBridge = [...bridge.keys()].filter(
    (id) => !output[id],
  );

  console.log("\n📊 Summary:");
  console.log(`  Total sites:       ${sites.length}`);
  console.log(
    `  Categories:        Cultural=${categories.Cultural}, ` +
      `Natural=${categories.Natural}, Mixed=${categories.Mixed}`,
  );
  console.log(`  With Wikipedia:    ${withWikipedia.length}`);
  console.log(`  With thumbnail:    ${withThumbnail.length}`);
  console.log(`  In danger:         ${inDanger.length}`);
  console.log(`  Transboundary:     ${transboundary.length}`);
  if (unmatchedBridge.length > 0) {
    console.log(
      `  Wikidata entries with no UNESCO match: ${unmatchedBridge.length}`,
    );
  }
}

// ─── Main ───────────────────────────────────────────────

async function main(): Promise<void> {
  const totalStart = Date.now();
  console.log("=== UNESCO Bingo: Fetch Site Data ===");
  console.log(`  Cache: ${NO_CACHE ? "disabled (--no-cache)" : "enabled (24h TTL)"}`);
  console.log(`  Output: ${OUTPUT_PATH}`);

  // Phase 1: UNESCO data (fatal on failure)
  let unescoData: Map<string, SiteUnescoData>;
  try {
    unescoData = await fetchUnescoData();
  } catch (err) {
    console.error(
      "\n❌ Fatal: UNESCO API fetch failed. Cannot continue.",
    );
    console.error(err);
    return process.exit(1);
  }

  // Phase 2: Wikidata bridge (non-fatal)
  let bridge = new Map<string, WikidataBridgeEntry>();
  try {
    bridge = await fetchWikidataBridge();
  } catch (err) {
    console.warn(
      "\n⚠ Wikidata SPARQL failed. Continuing without Wikipedia enrichment.",
    );
    console.warn(err instanceof Error ? err.message : err);
  }

  // Phase 3: Wikipedia summaries (non-fatal, per-request)
  let summaries = new Map<string, WikipediaSummary>();
  if (bridge.size > 0) {
    try {
      summaries = await fetchWikipediaSummaries(bridge);
    } catch (err) {
      console.warn(
        "\n⚠ Wikipedia fetch encountered a fatal error. Continuing with partial data.",
      );
      console.warn(err instanceof Error ? err.message : err);
    }
  }

  // Assemble and write
  console.log("\n💾 Assembling output...");
  const output = assembleOutput(unescoData, bridge, summaries);
  logStats(output, bridge);

  const outputDir = dirname(OUTPUT_PATH);
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), "utf-8");

  const totalElapsed = Date.now() - totalStart;
  console.log(
    `\n✅ Wrote ${Object.keys(output).length} sites to ${OUTPUT_PATH}`,
  );
  console.log(`   Total time: ${formatDuration(totalElapsed)}`);
}

main().catch((err) => {
  console.error("Unhandled error:", err);
  process.exit(1);
});
