import type { Metadata } from "next";
import { Squircle } from "@squircle-js/react";
import { BackLink } from "@/components/docs/back-link";
import { SmartLink } from "@/components/docs/smart-link";
import { PAGES } from "@/lib/pages";
import { homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/;
const LINK = "rounded-sm text-ink underline decoration-from-font underline-offset-2 focus-ring";

function Inline({ text }: { text: string }) {
  return text.split(INLINE).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <strong key={i} className="font-medium text-ink">{bold[1]}</strong>;
    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    if (link) return <SmartLink key={i} href={link[2]} className={LINK}>{link[1]}</SmartLink>;
    return part;
  });
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const info = PAGES[(await params).page];
  return { title: `${info.title} · ${SITE.name}`, description: info.description ?? SITE.description };
}

export default async function InfoPage({ params }: PageProps<"/[page]">) {
  const { page } = await params;
  const info = PAGES[page];

  return (
    <>
      <BackLink href={homePath}>Back</BackLink>
      <h1 className="mt-10 text-4xl leading-tight font-medium tracking-[-0.02em] text-ink">{info.title}</h1>
      {info.description && <p className="mt-4 text-base leading-[26px] text-ink-muted">{info.description}</p>}
      {info.updated && <p className="mt-2 text-sm text-hint">Last updated {info.updated}</p>}
      <div className="mt-12 space-y-12">
        {info.sections.map((section, i) => (
          <section key={section.heading ?? i} className="space-y-3 text-[15px] leading-[26px] text-ink-muted">
            {section.heading && <h2 className="text-lg leading-7 font-medium text-ink">{section.heading}</h2>}
            {section.text?.map((text) => <p key={text}><Inline text={text} /></p>)}
            {section.code && (
              <Squircle asChild cornerRadius={12}>
                <code className="block overflow-x-auto bg-tint px-4 py-3 font-mono text-[13px] text-ink">{section.code}</code>
              </Squircle>
            )}
            {section.list && (
              <ul className="list-disc space-y-1 pl-5 marker:text-hint">
                {section.list.map((item) => <li key={item}><Inline text={item} /></li>)}
              </ul>
            )}
            {section.links && (
              <ul className="space-y-1.5">
                {section.links.map(([name, href]) => (
                  <li key={name}>
                    <SmartLink href={href} className={LINK}>{name} ↗</SmartLink>
                  </li>
                ))}
              </ul>
            )}
            {section.closing?.map((text) => <p key={text}><Inline text={text} /></p>)}
          </section>
        ))}
      </div>
    </>
  );
}
