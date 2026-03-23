import type React from "react";

import { cn } from "@/lib/utils";

type LinkProps = React.ComponentProps<"a">;

function Link({ className, ...props }: LinkProps) {
  return (
    <a
      className={cn(
        "text-sky-800 underline decoration-sky-800/40 underline-offset-2 hover:decoration-sky-800",
        className,
      )}
      {...props}
    />
  );
}

export { Link };
export type { LinkProps };
