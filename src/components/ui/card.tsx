import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl bg-white border border-pine-100 shadow-card", className)}
      {...props}
    />
  );
}

type BadgeTone = "pine" | "coral" | "indigo" | "neutral" | "amber";

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const tones: Record<BadgeTone, string> = {
    pine: "bg-pine-50 text-pine-700",
    coral: "bg-coral-500/10 text-coral-600",
    indigo: "bg-indigo-500/10 text-indigo-600",
    neutral: "bg-mist-200 text-ink-700",
    amber: "bg-amber-100 text-amber-700",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
