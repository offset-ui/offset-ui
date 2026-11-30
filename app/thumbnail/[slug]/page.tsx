import type { Metadata } from "next";
import { LiveThumbnail } from "@/components/docs/live-thumbnail";
import { componentParams, requireComponent } from "@/lib/registry";
import thumbnailSize from "@/lib/thumbnail-size.json";

export const dynamicParams = false;
export const generateStaticParams = componentParams;
export const metadata: Metadata = { robots: { index: false } };

export default async function ThumbnailCapture({ params }: PageProps<"/thumbnail/[slug]">) {
  const { slug } = await params;
  requireComponent(slug);
  return (
    <div className="relative overflow-hidden bg-stage" style={thumbnailSize}>
      <LiveThumbnail slug={slug} />
    </div>
  );
}
