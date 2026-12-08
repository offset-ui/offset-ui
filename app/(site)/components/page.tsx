import type { Metadata } from "next";
import { BackLink } from "@/components/docs/back-link";
import { ComponentWall } from "@/components/docs/component-wall";
import { FilterPills } from "@/components/docs/filter-pills";
import { COMPONENTS } from "@/lib/registry";
import { homePath } from "@/lib/routes";
import { SITE } from "@/lib/site";

const DESCRIPTION = "Every component, each with the prompt and the code to rebuild it in your AI agent of choice.";

export const metadata: Metadata = { title: `All components · ${SITE.name}`, description: DESCRIPTION };

export default function ComponentsIndex() {
  return (
    <div className="w-full flex-1 space-y-8 px-5 py-10 md:py-14">
      <header className="space-y-4">
        <BackLink href={homePath}>Back to Home</BackLink>
        <div className="space-y-1">
          <h1 className="page-title">All Components</h1>
          <p className="max-w-2xl text-base leading-[26px] text-muted">
            {COMPONENTS.length} components. {DESCRIPTION}
          </p>
        </div>
      </header>
      <FilterPills />
      <ComponentWall />
    </div>
  );
}
