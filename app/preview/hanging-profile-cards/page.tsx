"use client";

import { HangingProfileCards, type HangingProfileCardsProps } from "@/components/ui/hanging-profile-cards";
import { useTuned } from "../tuned";

export default function HangingProfileCardsDemo() {
  const tuned = useTuned<HangingProfileCardsProps>();
  return (
    <main className="flex min-h-screen items-center bg-stage">
      <HangingProfileCards {...tuned} />
    </main>
  );
}
