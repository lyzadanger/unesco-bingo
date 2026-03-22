import { describe, expect, it } from "vitest";
import type {
  GeneratedSiteData,
  LocalSiteOverrides,
  Site,
} from "../types/site";
import { mergeSiteData } from "./merge-site-data";

function makeSite(overrides: Partial<Site> = {}): Site {
  return {
    id: "1",
    unesco: {
      name: "Test Site",
      shortDescription: "A test site.",
      dateInscribed: 2000,
      category: "Cultural",
      criteria: ["i"],
      countries: ["Testland"],
      isoCodes: ["TL"],
      region: "Test Region",
      isInDanger: false,
      isTransboundary: false,
    },
    wikipedia: {},
    ...overrides,
  };
}

describe("mergeSiteData", () => {
  it("returns generated data unchanged when overrides are empty", () => {
    const generated: GeneratedSiteData = {
      "1": makeSite({ id: "1" }),
    };
    const local: LocalSiteOverrides = {};

    const result = mergeSiteData(generated, local);

    expect(result).toEqual(generated);
  });

  it("overrides individual unesco fields without clobbering others", () => {
    const generated: GeneratedSiteData = {
      "1": makeSite({
        id: "1",
        unesco: {
          ...makeSite().unesco,
          name: "Original Name",
          shortDescription: "Original description.",
        },
      }),
    };
    const local: LocalSiteOverrides = {
      "1": {
        unesco: { shortDescription: "Better description." },
      },
    };

    const result = mergeSiteData(generated, local);

    expect(result["1"]?.unesco.name).toBe("Original Name");
    expect(result["1"]?.unesco.shortDescription).toBe(
      "Better description.",
    );
  });

  it("overrides individual wikipedia fields", () => {
    const generated: GeneratedSiteData = {
      "1": makeSite({
        id: "1",
        wikipedia: {
          wikidataId: "Q123",
          wikipediaUrl: "https://en.wikipedia.org/wiki/Test",
          wikipediaExtract: "Original extract.",
        },
      }),
    };
    const local: LocalSiteOverrides = {
      "1": {
        wikipedia: { wikipediaExtract: "Custom extract." },
      },
    };

    const result = mergeSiteData(generated, local);

    expect(result["1"]?.wikipedia.wikidataId).toBe("Q123");
    expect(result["1"]?.wikipedia.wikipediaExtract).toBe(
      "Custom extract.",
    );
  });

  it("ignores overrides for site IDs not in generated data", () => {
    const generated: GeneratedSiteData = {
      "1": makeSite({ id: "1" }),
    };
    const local: LocalSiteOverrides = {
      "999": {
        unesco: { name: "Ghost site" },
      },
    };

    const result = mergeSiteData(generated, local);

    expect(Object.keys(result)).toEqual(["1"]);
    expect(result["999"]).toBeUndefined();
  });

  it("does not mutate the original generated data", () => {
    const site = makeSite({ id: "1" });
    const generated: GeneratedSiteData = { "1": site };
    const local: LocalSiteOverrides = {
      "1": { unesco: { name: "Overridden" } },
    };

    const result = mergeSiteData(generated, local);

    expect(result["1"]?.unesco.name).toBe("Overridden");
    expect(site.unesco.name).toBe("Test Site");
  });

  it("handles overrides for both unesco and wikipedia at once", () => {
    const generated: GeneratedSiteData = {
      "42": makeSite({
        id: "42",
        unesco: { ...makeSite().unesco, name: "Machu Picchu" },
        wikipedia: { wikipediaExtract: "Old extract." },
      }),
    };
    const local: LocalSiteOverrides = {
      "42": {
        unesco: { shortDescription: "Custom desc." },
        wikipedia: { wikipediaExtract: "New extract." },
      },
    };

    const result = mergeSiteData(generated, local);

    expect(result["42"]?.unesco.name).toBe("Machu Picchu");
    expect(result["42"]?.unesco.shortDescription).toBe(
      "Custom desc.",
    );
    expect(result["42"]?.wikipedia.wikipediaExtract).toBe(
      "New extract.",
    );
  });
});
