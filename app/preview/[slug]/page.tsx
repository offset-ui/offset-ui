import { DemoStage } from "@/components/docs/demo-stage";
import { componentParams, requireComponent } from "@/lib/registry";

export const dynamicParams = false;
export const generateStaticParams = componentParams;

export default async function Preview({ params }: PageProps<"/preview/[slug]">) {
  const { slug } = await params;
  requireComponent(slug);
  return (
    <main className="h-dvh bg-stage">
      <DemoStage slug={slug} />
    </main>
  );
}
