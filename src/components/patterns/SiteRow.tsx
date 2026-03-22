import type { SiteRowData } from "@/types/site";
import { CategoryBadge } from "./CategoryBadge";
import { CriteriaBadge } from "./CriteriaBadge";
import { SiteThumbnail } from "./SiteThumbnail";

type SiteRowProps = {
  row: SiteRowData;
};

export function SiteRow({ row }: SiteRowProps) {
  const { site } = row;
  const { unesco } = site;
  const thumb = site.wikipedia.wikipediaThumbnailUrl;

  return (
    <div className="flex flex-row flex-wrap items-start gap-3 border-b border-stone-200 py-3 last:border-b-0">
      <SiteThumbnail src={thumb} alt={unesco.name} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-base text-sky-800">{unesco.name}</p>
        <p className="mt-0.5 text-sm text-stone-600">
          {unesco.countries.join(", ")}
        </p>
        <p className="mt-0.5 text-sm text-stone-500">
          Inscribed {unesco.dateInscribed}
        </p>
      </div>
      <div className="flex max-w-full flex-wrap items-center gap-1.5">
        <CategoryBadge category={unesco.category} />
        {unesco.criteria.map((code) => (
          <CriteriaBadge key={code} code={code} />
        ))}
      </div>
    </div>
  );
}
