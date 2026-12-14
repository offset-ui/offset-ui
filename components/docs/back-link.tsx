import Image from "next/image";
import Link from "next/link";
import { Squircle } from "@squircle-js/react";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Squircle asChild cornerRadius={12}>
      <Link href={href} className="button w-fit bg-tint text-ink hover:bg-tint-hover">
        <Image aria-hidden src="/icons/back.svg" alt="" width={16} height={16} />
        {children}
      </Link>
    </Squircle>
  );
}
