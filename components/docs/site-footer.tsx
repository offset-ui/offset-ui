import { COMPONENTS } from "@/lib/registry";
import { componentPath, infoPaths, PAGE_LINKS } from "@/lib/routes";
import { SITE, SOCIAL_LINKS } from "@/lib/site";
import { FooterPattern } from "./footer-pattern";
import { SmartLink } from "./smart-link";

const COLUMNS: [string, [string, string][]][] = [
  ["Components", COMPONENTS.slice(0, 6).map((c) => [c.name, componentPath(c.slug)])],
  ["Pages", PAGE_LINKS],
  ["Elsewhere", [["GitHub", SITE.github], ...SOCIAL_LINKS]],
];
const LEGAL_LINKS = [["Privacy", infoPaths.privacy], ["Terms", infoPaths.terms]] as const;

const LINK = "rounded-sm text-muted transition-colors hover:text-foreground focus-ring";

export function SiteFooter() {
  return (
    <footer className="mt-auto flex min-h-[88svh] flex-col bg-background">
      <div className="grid gap-10 px-5 pt-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs space-y-4">
          <p className="wordmark">{SITE.wordmark}</p>
          <p className="text-sm leading-relaxed text-muted">{SITE.description}</p>
          <SmartLink href={SITE.socials.linkedin} className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3 py-1.5 text-xs text-muted focus-ring">
            By <span className="font-medium text-foreground">{SITE.author}</span> ↗
          </SmartLink>
        </div>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title} className="space-y-3">
            <h2 className="text-sm font-medium">{title}</h2>
            <ul className="space-y-2 text-sm">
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
      <FooterPattern />
      <div className="flex flex-col items-center justify-between gap-3 px-5 py-6 text-sm text-muted md:flex-row">
        <p>
          © {new Date().getFullYear()} {SITE.wordmark} • Built in public by <span className="text-foreground">{SITE.author}</span>
        </p>
        <ul className="flex gap-6">
          {LEGAL_LINKS.map(([name, href]) => (
            <li key={name}>
              <SmartLink href={href} className={LINK}>
                {name}
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
