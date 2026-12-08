"use client";

import { useEffect, useRef, useState } from "react";
import { Inter } from "next/font/google";
import { ImposterCaptcha, type ImposterCaptchaProps } from "@/components/ui/imposter-captcha";
import { useTuned } from "../tuned";

const inter = Inter({ subsets: ["latin"] });

export default function ImposterCaptchaDemo() {
  const tuned = useTuned<ImposterCaptchaProps>();
  const [seen, setSeen] = useState(false);
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        view.disconnect();
      },
      { threshold: 0.5 },
    );
    view.observe(stage.current!);
    return () => view.disconnect();
  }, []);

  return (
    <main ref={stage} className={`${inter.className} flex min-h-screen items-center justify-center bg-stage p-6`}>
      <ImposterCaptcha key={String(seen)} scale={0.65} {...tuned} />
    </main>
  );
}
