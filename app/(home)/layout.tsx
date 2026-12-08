import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import { HomeHeader } from "@/components/docs/home-header";
import { SiteFooter } from "@/components/docs/site-footer";

const poppins = Poppins({ weight: "500", style: "italic", subsets: ["latin"], variable: "--font-poppins" });

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${poppins.variable} flex min-h-screen flex-col`}>
      <HomeHeader />
      <main className="flex w-full flex-1 flex-col">{children}</main>
      <SiteFooter />
    </div>
  );
}
