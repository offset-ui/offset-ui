import type { ReactNode } from "react";
import { Squircle } from "@squircle-js/react";
import { cn } from "@/lib/utils";
import { SmartLink } from "./smart-link";

const VARIANTS = {
  primary: "bg-[#111] text-white hover:bg-[#111]/85",
  outline: "relative isolate bg-(--ring) text-foreground [--fill:var(--background)] [--ring:color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:[--fill:color-mix(in_srgb,var(--foreground)_3%,var(--background))]",
} as const;

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
};

export function Button({ href, children, variant = "primary", className }: ButtonProps) {
  return (
    <Squircle asChild cornerRadius={8}>
      <SmartLink
        href={href}
        className={cn("inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap px-5 text-sm font-medium transition-colors focus-ring-offset", VARIANTS[variant], className)}
      >
        {variant === "outline" && (
          <Squircle asChild cornerRadius={7}>
            <span aria-hidden className="absolute inset-px -z-10 bg-(--fill) transition-colors" />
          </Squircle>
        )}
        {children}
      </SmartLink>
    </Squircle>
  );
}
