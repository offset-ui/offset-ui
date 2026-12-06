import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SmartLink } from "./smart-link";

export const VARIANTS = {
  primary: "continuous bg-[#111] text-white hover:bg-[#111]/85",
  outline: "continuous-ring text-foreground [--fill:var(--background)] [--ring:color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:[--fill:color-mix(in_srgb,var(--foreground)_3%,var(--background))]",
} as const;

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
};

export function Button({ href, children, variant = "primary", className }: ButtonProps) {
  return (
    <SmartLink
      href={href}
      className={cn("inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap px-5 text-sm font-medium transition-colors [--r:var(--radius-control)] focus-ring-offset", VARIANTS[variant], className)}
    >
      {children}
    </SmartLink>
  );
}
