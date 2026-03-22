import { Badge } from "@/components/ui/primitives/badge";
import { getCriterionLabel } from "@/lib/criteria";

type CriteriaBadgeProps = {
  code: string;
};

export function CriteriaBadge({ code }: CriteriaBadgeProps) {
  return (
    <Badge
      variant="outline"
      className="h-auto min-h-5 overflow-visible rounded-full border-stone-300 px-2 py-0.5 text-[0.65rem] font-normal leading-none text-stone-600"
    >
      {getCriterionLabel(code)}
    </Badge>
  );
}
