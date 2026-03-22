import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/primitives/accordion";
import type { CountryGroupData } from "@/types/site";
import { SiteRow } from "./SiteRow";

type CountryGroupProps = {
  country: CountryGroupData;
};

export function CountryGroup({ country }: CountryGroupProps) {
  const count = country.sites.length;

  return (
    <AccordionItem value={country.country}>
      <AccordionTrigger className="font-display text-stone-800 hover:no-underline">
        <span className="flex w-full items-baseline justify-between gap-3 pr-2">
          <span>{country.country}</span>
          <span className="shrink-0 text-sm font-normal text-stone-500 tabular-nums">
            {count} {count === 1 ? "site" : "sites"}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="ps-1">
        {country.sites.map((row) => (
          <SiteRow
            key={`${row.site.id}-${row.countryContext}`}
            row={row}
          />
        ))}
      </AccordionContent>
    </AccordionItem>
  );
}
