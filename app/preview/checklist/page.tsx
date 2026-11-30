import { Noto_Color_Emoji } from "next/font/google";
import { Checklist } from "@/components/ui/checklist";

const emoji = Noto_Color_Emoji({ subsets: ["emoji"], weight: "400", display: "swap", preload: false });
const emojiWithoutResizedFallback = emoji.style.fontFamily.split(",")[0];

export default function ChecklistDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stage p-6" style={{ fontFamily: `"Segoe UI", system-ui, "Apple Color Emoji", ${emojiWithoutResizedFallback}, sans-serif` }}>
      <Checklist />
    </main>
  );
}
