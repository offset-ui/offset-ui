"use client";

import { SharePanel, type SharePanelProps } from "@/components/ui/share-panel";
import { useTuned } from "../tuned";

export default function SharePanelDemo() {
  const tuned = useTuned<SharePanelProps>();
  return (
    <main className="flex min-h-screen items-center justify-center bg-stage p-8">
      <SharePanel {...tuned} />
    </main>
  );
}
