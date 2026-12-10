import type { ComponentProps } from "react";
import Link from "next/link";

export function SmartLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  if (href.startsWith("/")) return <Link href={href} {...props} />;
  return <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" {...props} />;
}
