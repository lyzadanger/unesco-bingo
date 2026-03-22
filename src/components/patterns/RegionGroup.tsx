import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/primitives/accordion";
import type { RegionGroupData } from "@/types/site";
import { CountryGroup } from "./CountryGroup";

type RegionGroupProps = {
  region: RegionGroupData;
};

export function RegionGroup({ region }: RegionGroupProps) {
  const countryKeys = region.countries.map((c) => c.country);
  const n = region.uniqueSiteCount;

  return (
    <AccordionItem value={region.region}>
      <AccordionTrigger className="font-display text-stone-800 hover:no-underline">
        <span className="flex w-full items-baseline justify-between gap-3 pr-2">
          <span>{region.region}</span>
          <span className="shrink-0 text-sm font-normal text-stone-500 tabular-nums">
            {n} {n === 1 ? "site" : "sites"}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <Accordion
          type="multiple"
          defaultValue={countryKeys}
          className="w-full border-0 shadow-none"
        >
          {region.countries.map((c) => (
            <CountryGroup key={c.country} country={c} />
          ))}
        </Accordion>
      </AccordionContent>
    </AccordionItem>
  );
}
