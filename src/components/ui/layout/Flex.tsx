import type React from "react";

import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const flexVariants = cva("flex gap-(--gap)", {
  variants: {
    direction: {
      row: "flex-row",
      col: "flex-col",
    },
  },
});

type AnyFlexComponentProps = React.ComponentProps<"div"> & {
  /** Set gap between items, in spacing units */
  spacing?: number;
};

type FlexProps = AnyFlexComponentProps &
  VariantProps<typeof flexVariants> & {
    asChild?: boolean;
  };

function gapValue(units: number): string {
  if (units === 0) return "0px";
  return `calc(var(--spacing) * ${units})`;
}

/**
 * A thin abstraction around a flex container.
 */
function Flex({
  asChild,
  className,
  direction = "row",
  spacing = 0,
  ...props
}: FlexProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="flex"
      style={{ "--gap": gapValue(spacing) } as React.CSSProperties}
      className={cn(flexVariants({ direction }), className)}
      {...props}
    />
  );
}

/**
 * Convenience wrapper around Flex with direction set
 * to row.
 */
function FlexRow({ ...props }: AnyFlexComponentProps) {
  return <Flex direction="row" {...props} />;
}

/**
 * Convenience wrapper around Flex with direction set
 * to column.
 */
function FlexColumn({ ...props }: AnyFlexComponentProps) {
  return <Flex direction="col" {...props} />;
}

export { Flex, FlexRow, FlexColumn };
