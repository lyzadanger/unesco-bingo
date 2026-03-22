import { describe, expect, it } from "vitest";
import type { Site } from "../types/site";
import { groupSitesByRegionAndCountry } from "./group-sites";

function site(p: {
  id: string;
  name: string;
  region: string;
  countries: string[];
}): Site {
  return {
    id: p.id,
    unesco: {
      name: p.name,
      shortDescription: "",
      dateInscribed: 2000,
      category: "Cultural",
      criteria: [],
      countries: p.countries,
      isoCodes: [],
      region: p.region,
      isInDanger: false,
      isTransboundary: p.countries.length > 1,
    },
    wikipedia: {},
  };
}

describe("groupSitesByRegionAndCountry", () => {
  it("groups a single-country site under its region and country", () => {
    const groups = groupSitesByRegionAndCountry([
      site({
        id: "1",
        name: "Alpha",
        region: "Europe and North America",
        countries: ["France"],
      }),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0]!.region).toBe("Europe and North America");
    expect(groups[0]!.uniqueSiteCount).toBe(1);
    expect(groups[0]!.countries).toEqual([
      {
        country: "France",
        sites: [
          {
            site: expect.objectContaining({ id: "1" }),
            countryContext: "France",
          },
        ],
      },
    ]);
  });

  it("lists transboundary sites under each country with correct context", () => {
    const s = site({
      id: "tb",
      name: "Crossborder",
      region: "Europe and North America",
      countries: ["Poland", "Belarus"],
    });

    const groups = groupSitesByRegionAndCountry([s]);
    expect(groups[0]!.uniqueSiteCount).toBe(1);
    expect(groups[0]!.countries).toHaveLength(2);

    const poland = groups[0]!.countries.find((c) => c.country === "Poland");
    const belarus = groups[0]!.countries.find((c) => c.country === "Belarus");
    expect(poland?.sites[0]?.countryContext).toBe("Poland");
    expect(belarus?.sites[0]?.countryContext).toBe("Belarus");
    expect(poland?.sites[0]?.site.id).toBe("tb");
    expect(belarus?.sites[0]?.site.id).toBe("tb");
  });

  it("splits sites across regions", () => {
    const groups = groupSitesByRegionAndCountry([
      site({
        id: "a",
        name: "A",
        region: "Asia",
        countries: ["Japan"],
      }),
      site({
        id: "b",
        name: "B",
        region: "Africa",
        countries: ["Kenya"],
      }),
    ]);

    expect(groups.map((g) => g.region)).toEqual(["Africa", "Asia"]);
    expect(groups[0]!.uniqueSiteCount).toBe(1);
    expect(groups[1]!.uniqueSiteCount).toBe(1);
  });

  it("sorts regions, countries, and sites alphabetically", () => {
    const groups = groupSitesByRegionAndCountry([
      site({
        id: "2",
        name: "Zebra Site",
        region: "Z Region",
        countries: ["Zanzibar"],
      }),
      site({
        id: "1",
        name: "Alpha Site",
        region: "A Region",
        countries: ["Zimbabwe", "Angola"],
      }),
    ]);

    expect(groups.map((g) => g.region)).toEqual(["A Region", "Z Region"]);

    const aRegion = groups[0]!;
    expect(aRegion.countries.map((c) => c.country)).toEqual([
      "Angola",
      "Zimbabwe",
    ]);
    expect(aRegion.countries[0]!.sites[0]!.site.unesco.name).toBe(
      "Alpha Site",
    );
    expect(aRegion.countries[1]!.sites[0]!.site.unesco.name).toBe(
      "Alpha Site",
    );

    const zRegion = groups[1]!;
    expect(zRegion.countries[0]!.sites[0]!.site.unesco.name).toBe(
      "Zebra Site",
    );
  });

  it("counts unique sites per region when a site appears in multiple countries", () => {
    const groups = groupSitesByRegionAndCountry([
      site({
        id: "same",
        name: "Shared",
        region: "R",
        countries: ["A", "B"],
      }),
      site({
        id: "other",
        name: "Other",
        region: "R",
        countries: ["A"],
      }),
    ]);

    expect(groups[0]!.uniqueSiteCount).toBe(2);
    const countryA = groups[0]!.countries.find((c) => c.country === "A");
    expect(countryA?.sites).toHaveLength(2);
  });
});
