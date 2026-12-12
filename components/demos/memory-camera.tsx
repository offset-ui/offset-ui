"use client";

import { MemoryCamera, type MemoryCameraProps } from "@/components/ui/memory-camera";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<MemoryCameraProps>();
  return (
    <div className="w-[520px] shrink-0">
      <MemoryCamera {...tuned} />
    </div>
  );
}
