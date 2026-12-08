import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div {...props} className={cn("continuous-ring p-px [--r:var(--radius-card)]", className)}>
      <div className="continuous relative size-full [--r:calc(var(--radius-card)-1px)]">{children}</div>
    </div>
  );
}
