import { MORPH } from "@/components/docs/card-transition";
import { FRAME, STAGE_HEIGHT } from "@/components/docs/viewer-frame";
import { cn } from "@/lib/utils";

export default function ComponentModalLoading() {
  return <div aria-busy className={cn(FRAME, MORPH, STAGE_HEIGHT, "motion-safe:animate-pulse")} />;
}
