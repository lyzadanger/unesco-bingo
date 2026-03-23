import type React from "react";

import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

export type BoxProps = React.ComponentProps<"div"> & { asChild?: boolean };

/**
 * An extremely thin abstraction around a div. This
 * marks the div as a layout and presentational
 * component.
 */
function Box({ asChild, className, ...props }: BoxProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp className={cn(className)} {...props} />;
}

export { Box };
