import { Squircle } from "@squircle-js/react";
import { createHighlighter } from "shiki";

const highlighter = createHighlighter({ themes: ["github-light"], langs: ["tsx", "bash"] });

export async function CodeBlock({ code, lang = "tsx" }: { code: string; lang?: "tsx" | "bash" }) {
  const html = (await highlighter).codeToHtml(code.trimEnd(), { lang, theme: "github-light" });
  return (
    <Squircle asChild cornerRadius={8}>
      <div className="overflow-x-auto bg-ink/[.04] p-4 font-mono text-[13px] leading-[21px] [&_pre]:bg-transparent!" dangerouslySetInnerHTML={{ __html: html }} />
    </Squircle>
  );
}
