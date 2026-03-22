import type {
  GeneratedSiteData,
  LocalSiteOverrides,
} from "../types/site";

/**
 * Deep-merges local overrides onto generated site data.
 * For each site ID present in `local`, the `unesco` and
 * `wikipedia` sub-objects are spread with the override
 * (local wins). Sites not in `local` pass through unchanged.
 */
export function mergeSiteData(
  generated: GeneratedSiteData,
  local: LocalSiteOverrides,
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
