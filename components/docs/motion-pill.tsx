import { cn } from "@/lib/utils";
import { NewBadge } from "./new-badge";

export function MotionPill({ className }: { className?: string }) {
  return (
    <div className={cn("continuous flex items-center gap-2 bg-brand/5 px-3 py-1.5 [--r:var(--radius-control)]", className)}>
      <span className="block h-5 whitespace-nowrap font-display text-sm leading-5 tracking-[-0.07em] text-foreground" style={{ wordSpacing: "0.09em", paddingRight: 2 }}>
        <span className="font-normal">Offset</span> <span className="font-futura font-bold italic">MOTION</span>
      </span>
      <NewBadge>Coming Soon</NewBadge>
    </div>
  );
}
