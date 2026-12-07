"use client";

import { IsometricKeyboard, type IsometricKeyboardProps } from "@/components/ui/isometric-keyboard";
import { useTuned } from "../tuned";

export default function IsometricKeyboardDemo() {
  const tuned = useTuned<IsometricKeyboardProps>();
  return (
    <main className="flex min-h-screen items-center justify-center bg-stage p-8">
      <div className="w-full max-w-[512px]">
        <IsometricKeyboard theme="light" {...tuned} />
      </div>
    </main>
  );
}
