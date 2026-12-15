import type { ReactNode } from "react";
import { Instrument_Serif, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { HomeHeader } from "@/components/docs/home-header";
import { Preloader } from "@/components/docs/preloader";
import { SiteFooter } from "@/components/docs/site-footer";
import { SmoothScroll } from "@/components/docs/smooth-scroll";

const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: "italic" });
const display = Plus_Jakarta_Sans({ variable: "--font-plus-jakarta", subsets: ["latin"], weight: "600" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: "500" });

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${serif.variable} ${display.variable} ${inter.variable} flex min-h-screen flex-col`}>
      <a href="#content" className="sr-only rounded-full bg-ink text-sm font-medium text-white focus:not-sr-only focus:px-4 focus:py-2 focus:fixed focus:top-3 focus:left-3 focus:z-[110] focus-ring-offset">
        Skip to content
      </a>
      <HomeHeader />
      <main id="content" tabIndex={-1} className="flex w-full flex-1 flex-col outline-none">
        {children}
      </main>
      <SiteFooter />
      <Preloader />
      <SmoothScroll />
    </div>
  );
}
