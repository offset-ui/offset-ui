import Image from "next/image";
import Link from "next/link";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="pill w-fit">
      <Image aria-hidden src="/icons/arrow-left.svg" alt="" width={16} height={16} />
      {children}
    </Link>
  );
}
