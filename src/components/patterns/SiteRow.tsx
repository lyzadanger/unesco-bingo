import type { SiteRowData } from "@/types/site";
import { Box } from "@/components/ui/layout/Box";
import { FlexColumn, FlexRow } from "@/components/ui/layout/Flex";
import { CategoryBadge } from "./CategoryBadge";
import { CriteriaBadge } from "./CriteriaBadge";
import { SiteThumbnail } from "./SiteThumbnail";

type SiteRowProps = {
  row: SiteRowData;
};

const titleLinkClass =
  "font-display text-base text-sky-800 underline decoration-sky-800/35 underline-offset-2 transition-colors hover:text-sky-900 hover:decoration-sky-900/50 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pank-400";

export function SiteRow({ row }: SiteRowProps) {
  const { site } = row;
  const { unesco } = site;
  const thumb = site.wikipedia.wikipediaThumbnailUrl;
  const wikiUrl = site.wikipedia.wikipediaUrl;

  return (
    <FlexRow
      spacing={3}
      className="flex-wrap items-start border-b border-stone-200 py-3 last:border-b-0"
    >
      <SiteThumbnail src={thumb} alt={unesco.name} />
      <FlexColumn spacing={1} className="min-w-0 flex-1">
        <Box className="font-display text-base leading-tight">
          {wikiUrl ? (
            <a
              href={wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={titleLinkClass}
            >
              {unesco.name}
            </a>
          ) : (
            <span className="text-sky-800">{unesco.name}</span>
          )}
        </Box>
        <Box className="m-0 text-sm leading-tight text-stone-600">
          {unesco.countries.join(", ")}
        </Box>
      </FlexColumn>
      <FlexColumn spacing={1} className="max-w-full shrink-0 items-end">
        <FlexRow
          spacing={1.5}
          className="max-w-full flex-wrap items-center justify-end"
        >
          <CategoryBadge category={unesco.category} />
          {unesco.criteria.map((code) => (
            <CriteriaBadge key={code} code={code} />
          ))}
        </FlexRow>
        <p className="m-0 text-right text-sm leading-tight text-stone-500 tabular-nums">
          Inscribed {unesco.dateInscribed}
        </p>
      </FlexColumn>
    </FlexRow>
  );
}
