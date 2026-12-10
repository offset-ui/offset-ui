import { Squircle } from "@squircle-js/react";
import { cn } from "@/lib/utils";
import { NewBadge } from "./new-badge";

export function MotionPill({ className }: { className?: string }) {
  return (
    <Squircle asChild cornerRadius={8}>
      <div className={cn("flex items-center gap-2 bg-brand/5 px-3 py-1.5", className)}>
        <span className="block h-5 whitespace-nowrap font-display text-sm leading-5 tracking-[-0.07em] text-foreground" style={{ wordSpacing: "0.09em", paddingRight: 2 }}>
          <span className="font-normal">Offset</span> <span className="font-futura font-bold italic">MOTION</span>
        </span>
        <NewBadge>Coming Soon</NewBadge>
      </div>
    </Squircle>
  );
}
