import { cn } from "@/lib/utils";

export function NewBadge({ className, children = "New" }: { className?: string; children?: string }) {
  return (
    <span className={cn("rounded-(--radius-badge) bg-brand/8 px-1.5 py-0.5 text-[10px] font-medium leading-[15px] text-brand/75", className)}>
      {children}
    </span>
  );
}
