import { Fragment } from "react";
import { Squircle } from "@squircle-js/react";
import { createHighlighter } from "shiki";

const highlighter = createHighlighter({ themes: ["github-light"], langs: ["tsx", "bash"] });

export async function CodeBlock({ code, lang = "tsx" }: { code: string; lang?: "tsx" | "bash" }) {
  const { tokens, fg } = (await highlighter).codeToTokens(code.trimEnd(), { lang, theme: "github-light" });
  return (
    <Squircle asChild cornerRadius={12}>
      <pre style={{ color: fg }} className="overflow-x-auto bg-ink/[.035] p-4 font-mono text-[13px] leading-[21px]">
        <code>
          {tokens.map((line, i) => (
            <Fragment key={i}>
              {line
                .reduce<{ color?: string; content: string }[]>((runs, { color, content }) => {
                  const last = runs.at(-1);
                  if (last && last.color === color) last.content += content;
                  else runs.push({ color, content });
                  return runs;
                }, [])
                .map(({ color, content }, j) => (color?.toLowerCase() === fg ? content : <span key={j} style={{ color }}>{content}</span>))}
              {"\n"}
            </Fragment>
          ))}
        </code>
      </pre>
    </Squircle>
  );
}
