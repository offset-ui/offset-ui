"use client";

import { SharePanel, type SharePanelProps } from "@/components/ui/share-panel";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<SharePanelProps>();
  return <SharePanel {...tuned} />;
}
