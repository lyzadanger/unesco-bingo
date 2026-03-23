import type React from "react";

import { cn } from "@/lib/utils";

import { Box, type BoxProps } from "./Box";

type GridProps = BoxProps & {
  /** Set gap between grid items, in spacing units */
  spacing?: number;
};

function gapValue(units: number): string {
  if (units === 0) return "0px";
  return `calc(var(--spacing) * ${units})`;
}

/**
 * A thin abstraction around a grid container. Consumers
 * establish the details of the grid layout via additional
 * `className` classes.
 */
function Grid({ className, spacing = 0, style, ...props }: GridProps) {
  return (
    <Box
      data-slot="grid"
      style={
        { "--gap": gapValue(spacing), ...style } as React.CSSProperties
      }
      className={cn("grid gap-(--gap)", className)}
      {...props}
    />
  );
}

export { Grid };
