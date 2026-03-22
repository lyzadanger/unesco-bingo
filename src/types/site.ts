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
 * Keyed by `id` (the UNESCO site ID / Wikidata P757
 * value).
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

/** A site placed in a specific country context (for grouped display). */
export interface SiteRowData {
  site: Site;
  /** The country this row appears under (relevant for transboundary sites). */
  countryContext: string;
}

export interface CountryGroupData {
  country: string;
  sites: SiteRowData[];
}

export interface RegionGroupData {
  region: string;
  countries: CountryGroupData[];
  /** Count of unique sites in the region (transboundary sites once). */
  uniqueSiteCount: number;
}
