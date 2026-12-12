"use client";

import { HangingProfileCards, type HangingProfileCardsProps } from "@/components/ui/hanging-profile-cards";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<HangingProfileCardsProps>();
  return <HangingProfileCards {...tuned} />;
}
