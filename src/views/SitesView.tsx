import { mergeSiteData } from "@/data/merge-site-data";
import generatedSites from "@/data/sites.generated.json";
import localSites from "@/data/sites.local.json";
import { groupSitesByRegionAndCountry } from "@/lib/group-sites";
import type {
  GeneratedSiteData,
  LocalSiteOverrides,
  RegionGroupData,
  Site,
} from "@/types/site";
import { Box } from "@/components/ui/layout/Box";
import { Attribution } from "@/components/patterns/Attribution";
import { SiteDirectory } from "@/components/patterns/SiteDirectory";

export function SitesView() {
  const merged: GeneratedSiteData = mergeSiteData(
    generatedSites as GeneratedSiteData,
    localSites as LocalSiteOverrides,
  );
  const sites: Site[] = Object.values(merged);
  const groups: RegionGroupData[] = groupSitesByRegionAndCountry(sites);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-display-sc text-4xl font-black text-pank">
        UNESCO Bingo
      </h1>
      <p className="mt-4 text-lg text-stone-600">
        Browse every UNESCO World Heritage Site, organized by region and
        country. Mark visits and share your progress in upcoming updates.
      </p>
      <Box className="mt-10 rounded-lg border border-stone-200 bg-white p-1 shadow-sm sm:p-2">
        <SiteDirectory groups={groups} />
      </Box>
      <Attribution />
    </main>
  );
}
