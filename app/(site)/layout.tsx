import type { ReactNode } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { HomeHeader } from "@/components/docs/home-header";
import { SiteFooter } from "@/components/docs/site-footer";

const jakarta = Plus_Jakarta_Sans({ weight: "600", subsets: ["latin"], variable: "--font-jakarta" });
const inter = Inter({ weight: "500", subsets: ["latin"], variable: "--font-inter" });

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${jakarta.variable} ${inter.variable} flex min-h-screen flex-col`}>
      <HomeHeader />
      <main className="flex w-full flex-1 flex-col">{children}</main>
      <SiteFooter />
    </div>
  );
}
