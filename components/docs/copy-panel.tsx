import Image from "next/image";
import { Squircle } from "@squircle-js/react";
import { COMPONENTS } from "@/lib/registry";
import { componentsPath, thumbnailPath } from "@/lib/routes";
import { Button } from "./button";
import { Panel } from "./panel";

const TILES = [...COMPONENTS, ...COMPONENTS].slice(0, 12);

export function CopyPanel() {
  return (
    <Panel className="[--fill:var(--stage)]">
      <div aria-hidden className="absolute inset-0 motion-safe:animate-[drift_20s_ease-in-out_infinite_alternate]">
        <ul className="absolute -left-[10%] -top-[22%] grid w-[120%] grid-cols-4 gap-4 [transform:perspective(1100px)_rotateX(58deg)_rotateZ(-22deg)]">
          {TILES.map((c, i) => (
            <li key={i} className="aspect-[16/10] drop-shadow-[0_12px_16px_rgba(0,0,0,.1)]">
              <Squircle asChild cornerRadius={24}>
                <div className="relative size-full bg-card">
                  <Image src={thumbnailPath(c.slug)} alt="" fill unoptimized className="object-cover" />
                </div>
              </Squircle>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--stage)_22%,transparent_62%)]" />
      <div className="relative flex min-h-[520px] flex-col items-center justify-end gap-4 px-6 pb-14 text-center">
        <h2 className="font-display text-4xl tracking-(--display-tracking) md:text-5xl">Copy for AI</h2>
        <p className="max-w-md text-base text-muted">One click copies the prompt and the code. Paste it into your agent and the component builds itself.</p>
        <Button href={componentsPath}>Browse components</Button>
      </div>
    </Panel>
  );
}
