import { Badge } from "@/components/ui/primitives/badge";
import { getCriterionLabel } from "@/lib/criteria";

type CriteriaBadgeProps = {
  code: string;
};

export function CriteriaBadge({ code }: CriteriaBadgeProps) {
  return (
    <Badge
      variant="outline"
      className="rounded-full border-stone-300 px-1.5 py-0 text-[0.65rem] font-normal text-stone-600"
    >
      {getCriterionLabel(code)}
    </Badge>
  );
}
