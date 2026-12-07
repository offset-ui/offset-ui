"use client";

import { MemoryCamera, type MemoryCameraProps } from "@/components/ui/memory-camera";
import { useTuned } from "../tuned";

export default function MemoryCameraDemo() {
  const tuned = useTuned<MemoryCameraProps>();
  return (
    <main className="flex min-h-screen items-center justify-center bg-stage p-6">
      <MemoryCamera {...tuned} />
    </main>
  );
}
