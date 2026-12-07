import type { Metadata } from "next";
import { ComponentViewer } from "@/components/docs/component-viewer";
import { PAGE } from "@/components/docs/viewer-frame";
import { componentParams, requireComponent } from "@/lib/registry";
import { componentPath } from "@/lib/routes";
import { SITE } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = componentParams;

export async function generateMetadata({ params }: PageProps<"/components/[slug]">): Promise<Metadata> {
  const entry = requireComponent((await params).slug);
  const title = `${entry.name} · ${SITE.name}`;
  return { title, description: entry.description, openGraph: { title, description: entry.description, url: componentPath(entry.slug) } };
}

export default async function ComponentPage({ params }: PageProps<"/components/[slug]">) {
  return (
    <div className={PAGE}>
      <ComponentViewer slug={(await params).slug} />
    </div>
  );
}
