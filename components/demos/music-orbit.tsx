"use client";

import { MusicOrbit, type MusicOrbitProps } from "@/components/ui/music-orbit";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<MusicOrbitProps>();
  return <MusicOrbit {...tuned} />;
}
