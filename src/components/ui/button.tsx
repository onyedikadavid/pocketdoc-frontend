import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "coral" | "outline-light";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
}

const variants: Record<Variant, string> = {
  primary: "bg-pine-700 text-white hover:bg-pine-800 shadow-soft",
  secondary: "bg-mist-200 text-ink-900 hover:bg-mist-100",
  ghost: "bg-transparent text-pine-700 hover:bg-pine-50",
  coral: "bg-coral-500 text-white hover:bg-coral-600 shadow-soft",
  "outline-light": "bg-white/10 text-white border border-white/40 hover:bg-white/20",
};

const sizes: Record<Size, string> = {
  sm: "text-sm px-4 py-2 rounded-lg",
  md: "text-sm px-5 py-3 rounded-xl",
  lg: "text-base px-7 py-4 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  href,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
