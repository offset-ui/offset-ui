import Image from "next/image";
import { componentsPath, homePath, infoPaths } from "@/lib/routes";
import { repoUrl, SITE } from "@/lib/site";
import { RidgeDither } from "./ridge-dither";
import { SmartLink } from "./smart-link";

const { x, instagram, linkedin, email } = SITE.socials;

const COLUMNS: [string, [string, string][]][] = [
  ["Product", [["All components", componentsPath], ["Request a component", SITE.requestComponent], ["Report an issue", repoUrl("/issues")]]],
  ["Resources", [["GitHub", SITE.github], ["MIT License", repoUrl("/blob/main/LICENSE")], ["Privacy", infoPaths.privacy], ["Terms", infoPaths.terms]]],
  ["Company", [["About", infoPaths.about], ["Contact", infoPaths.contact], ["X", x], ["Instagram", instagram], ["LinkedIn", linkedin]]],
];

const SOCIALS = [
  ["X", x, <path key="x" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" fill="currentColor" stroke="none" />],
  ["GitHub", SITE.github, <path key="gh" d="M12 2.25a9.75 9.75 0 0 0-3.08 19c.49.09.67-.21.67-.47v-1.8c-2.72.59-3.3-1.15-3.3-1.15-.45-1.13-1.09-1.43-1.09-1.43-.89-.6.07-.59.07-.59.98.07 1.5 1.01 1.5 1.01.87 1.5 2.3 1.07 2.86.82.09-.63.34-1.07.62-1.31-2.17-.25-4.46-1.09-4.46-4.84 0-1.07.38-1.94 1.01-2.62-.1-.25-.44-1.24.1-2.59 0 0 .82-.26 2.69 1a9.3 9.3 0 0 1 4.9 0c1.87-1.26 2.69-1 2.69-1 .54 1.35.2 2.34.1 2.59.63.68 1.01 1.55 1.01 2.62 0 3.76-2.29 4.59-4.47 4.83.35.3.66.9.66 1.81v2.68c0 .26.18.57.68.47A9.75 9.75 0 0 0 12 2.25" fill="currentColor" stroke="none" />],
  ["Email", `mailto:${email}`, <><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="m4 8 8 5.5L20 8" /></>],
] as const;

const LINK = "rounded-sm text-ink-muted transition-colors hover:text-ink focus-ring";

export function SiteFooter() {
  return (
    <footer className="mt-auto flex min-h-[85svh] flex-col overflow-hidden text-sm tracking-[-0.1px]">
      <div className="flex flex-col gap-10 px-6 pt-14 pb-8 sm:gap-16 sm:pt-20 sm:pb-12 lg:flex-row lg:justify-between">
        <div className="flex max-w-[300px] flex-col items-start gap-4">
          <SmartLink href={homePath} aria-label={SITE.name} className="rounded-md text-[32px] leading-10 font-medium tracking-[-0.02em] text-ink focus-ring">
            Offset<span className="text-ink-muted">UI</span>
          </SmartLink>
          <p className="text-ink-muted">
            Open-source <span className="text-ink">React components</span> with motion you will remember.
          </p>
          <SmartLink href={linkedin} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-edge px-2 font-medium text-ink focus-ring">
            <Image src="/brand/author.png" alt="" width={26} height={26} className="size-[26px] rounded-full object-cover" />
            <span>
              <span className="text-ink-muted">By</span> {SITE.author}
            </span>
            <span aria-hidden className="font-normal text-ink-muted">
              ↗
            </span>
          </SmartLink>
          <ul className="flex gap-5">
            {SOCIALS.map(([name, href, icon]) => (
              <li key={name}>
                <SmartLink href={href} aria-label={name} className="flex rounded-sm text-ink-muted transition-colors hover:text-ink focus-ring">
                  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]">
                    {icon}
                  </svg>
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-3 gap-x-5 sm:gap-x-12">
          {COLUMNS.map(([title, links]) => (
            <nav key={title} aria-label={title} className="lg:w-[150px]">
              <h2 className="font-medium text-ink">{title}</h2>
              <ul className="mt-5 space-y-3">
                {links.map(([name, href]) => (
                  <li key={name}>
                    <SmartLink href={href} className={LINK}>
                      {name}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <RidgeDither className="relative -mt-12 min-h-[180px] flex-1 overflow-hidden sm:min-h-[240px]" />
    </footer>
  );
}
