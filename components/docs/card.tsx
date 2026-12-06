import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardProps = { header: ReactNode; headerClassName?: string; children: ReactNode };

export function Card({ header, headerClassName, children }: CardProps) {
  return (
    <div className="continuous-ring p-[5px] [--r:var(--radius-card)]">
      <div className={cn("flex items-center justify-between px-3 py-1.5", headerClassName)}>{header}</div>
      <div className="continuous bg-white [--r:20px]">
        {children}
      </div>
    </div>
  );
}
