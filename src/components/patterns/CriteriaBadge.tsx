import { Badge } from "@/components/ui/primitives/badge";
import { cn } from "@/lib/utils";
import { getCriterionLabel, getCriterionType } from "@/lib/criteria";

type CriteriaBadgeProps = {
  code: string;
};

/** Matches CategoryBadge accents: (i)–(vi) = cultural, (vii)–(x) = natural. */
const toneClassName: Record<
  ReturnType<typeof getCriterionType>,
  string
> = {
  cultural:
    "border-violet-accent-300 bg-violet-accent-100 text-violet-accent-900",
  natural: "border-teal-accent-300 bg-teal-accent-100 text-teal-accent-900",
};

export function CriteriaBadge({ code }: CriteriaBadgeProps) {
  const tone = getCriterionType(code);

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-auto min-h-5 overflow-visible rounded-full px-2 py-0.5 text-[0.65rem] font-normal leading-none",
        toneClassName[tone],
      )}
    >
      {getCriterionLabel(code)}
    </Badge>
  );
}
