import { Badge } from "@/components/ui/primitives/badge";
import { cn } from "@/lib/utils";

type CategoryBadgeProps = {
  category: "Cultural" | "Natural" | "Mixed";
};

const categoryClassName: Record<CategoryBadgeProps["category"], string> = {
  Cultural:
    "border-violet-accent-300 bg-violet-accent-100 text-violet-accent-900",
  Natural: "border-teal-accent-300 bg-teal-accent-100 text-teal-accent-900",
  Mixed: "border-amber-accent-300 bg-amber-accent-100 text-amber-accent-900",
};

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full border px-2 py-0 text-[0.7rem] font-medium",
        categoryClassName[category],
      )}
    >
      {category}
    </Badge>
  );
}
