import { IsometricKeyboard } from "@/components/ui/isometric-keyboard";

export default function IsometricKeyboardDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stage p-8">
      <div className="w-full max-w-[512px]">
        <IsometricKeyboard theme="light" />
      </div>
    </main>
  );
}
