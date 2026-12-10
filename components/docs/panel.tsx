import type { ComponentProps } from "react";
import { Squircle } from "@squircle-js/react";
import { cn } from "@/lib/utils";

export function Panel({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <Squircle asChild cornerRadius={24}>
      <div {...props} className={cn("bg-hairline p-px", className)}>
        <Squircle asChild cornerRadius={23}>
          <div className="relative size-full bg-(--fill,var(--card))">{children}</div>
        </Squircle>
      </div>
    </Squircle>
  );
}
