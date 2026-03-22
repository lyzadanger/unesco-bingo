import { Accordion } from "@/components/ui/primitives/accordion";
import type { RegionGroupData } from "@/types/site";
import { RegionGroup } from "./RegionGroup";

type SiteDirectoryProps = {
  groups: RegionGroupData[];
};

export function SiteDirectory({ groups }: SiteDirectoryProps) {
  return (
    <Accordion type="multiple" defaultValue={[]} className="w-full">
      {groups.map((g) => (
        <RegionGroup key={g.region} region={g} />
      ))}
    </Accordion>
  );
}
