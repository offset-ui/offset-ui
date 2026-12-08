"use client";

import { GrabToggle, type GrabToggleProps } from "@/components/ui/grab-toggle";
import { useTuned } from "../tuned";

export default function GrabToggleDemo() {
  const tuned = useTuned<GrabToggleProps>();
  return (
    <main className="flex min-h-screen items-center justify-center bg-stage p-8">
      <GrabToggle {...tuned} />
    </main>
  );
}
