import type { SiteRowData } from "@/types/site";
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
    <div className="flex flex-row flex-wrap items-start gap-3 border-b border-stone-200 py-3 last:border-b-0">
      <SiteThumbnail src={thumb} alt={unesco.name} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="font-display text-base leading-tight">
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
        </div>
        <div className="m-0 text-sm leading-tight text-stone-600">
          {unesco.countries.join(", ")}
        </div>
      </div>
      <div className="flex max-w-full shrink-0 flex-col items-end gap-1">
        <div className="flex max-w-full flex-wrap items-center justify-end gap-1.5">
          <CategoryBadge category={unesco.category} />
          {unesco.criteria.map((code) => (
            <CriteriaBadge key={code} code={code} />
          ))}
        </div>
        <p className="m-0 text-right text-sm leading-tight text-stone-500 tabular-nums">
          Inscribed {unesco.dateInscribed}
        </p>
      </div>
    </div>
  );
}
