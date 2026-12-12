"use client";

import { IsometricKeyboard, type IsometricKeyboardProps } from "@/components/ui/isometric-keyboard";
import { useTuned } from "./tuned";

export default function Demo() {
  const tuned = useTuned<IsometricKeyboardProps>();
  return <IsometricKeyboard theme="light" {...tuned} />;
}
