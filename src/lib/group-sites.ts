import type {
  CountryGroupData,
  RegionGroupData,
  Site,
  SiteRowData,
} from "../types/site";

/**
 * Groups flat site records by UNESCO region, then country. Transboundary
 * sites appear once per country row; each region reports a unique site
 * count by site id.
 */
export function groupSitesByRegionAndCountry(
  sites: Site[],
): RegionGroupData[] {
  const byRegion = new Map<string, Map<string, SiteRowData[]>>();

  for (const site of sites) {
    const region = site.unesco.region;
    let countryMap = byRegion.get(region);
    if (!countryMap) {
      countryMap = new Map();
      byRegion.set(region, countryMap);
    }

    for (const country of site.unesco.countries) {
      let rows = countryMap.get(country);
      if (!rows) {
        rows = [];
        countryMap.set(country, rows);
      }
      rows.push({ site, countryContext: country });
    }
  }

  const regionNames = [...byRegion.keys()].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" }),
  );

  return regionNames.map((region) => {
    const countryMap = byRegion.get(region)!;
    const countryNames = [...countryMap.keys()].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" }),
    );

    const uniqueIds = new Set<string>();
    for (const name of countryNames) {
      for (const row of countryMap.get(name)!) {
        uniqueIds.add(row.site.id);
      }
    }

    const countries: CountryGroupData[] = countryNames.map((country) => {
      const sitesInCountry = [...countryMap.get(country)!];
      sitesInCountry.sort((a, b) =>
        a.site.unesco.name.localeCompare(b.site.unesco.name, undefined, {
          sensitivity: "base",
        }),
      );
      return { country, sites: sitesInCountry };
    });

    return {
      region,
      countries,
      uniqueSiteCount: uniqueIds.size,
    };
  });
}
