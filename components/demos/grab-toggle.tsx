"use client";

import { GrabToggle, type GrabToggleProps } from "@/components/ui/grab-toggle";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<GrabToggleProps>();
  return <GrabToggle {...tuned} />;
}
