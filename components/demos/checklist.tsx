"use client";

import { Checklist, type ChecklistProps } from "@/components/ui/checklist";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<ChecklistProps>();
  return (
    <div style={{ fontFamily: 'system-ui, "Segoe UI", "Apple Color Emoji", sans-serif' }}>
      <Checklist {...tuned} />
    </div>
  );
}
