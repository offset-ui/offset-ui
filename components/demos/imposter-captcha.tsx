"use client";

import { useEffect, useRef, useState } from "react";
import { Inter } from "next/font/google";
import { ImposterCaptcha, type ImposterCaptchaProps } from "@/components/ui/imposter-captcha";
import { useTuned } from "./tuned";

const inter = Inter({ subsets: ["latin"] });

export default function Demo() {
  const tuned = useTuned<ImposterCaptchaProps>();
  const [seen, setSeen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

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
    <div ref={stage} className={`${inter.className} w-full`}>
      <ImposterCaptcha key={String(seen)} {...tuned} />
    </div>
  );
}
