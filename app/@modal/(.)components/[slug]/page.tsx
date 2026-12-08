import { ComponentViewer } from "@/components/docs/component-viewer";
import { componentParams } from "@/lib/registry";

export const dynamicParams = false;
export const generateStaticParams = componentParams;

export default async function ComponentModalPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ComponentViewer slug={(await params).slug} />;
}
