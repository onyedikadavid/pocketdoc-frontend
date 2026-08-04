import Image from "next/image";
import Link from "next/link";
import { Stethoscope } from "lucide-react";

export function AuthPhotoLayout({
  title,
  photoUrl,
  photoAlt,
  children,
}: {
  title: string;
  photoUrl: string;
  photoAlt: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-ink-900">
      <Image
        src={photoUrl}
        alt={photoAlt}
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/60" />

      <Link
        href="/"
        className="absolute left-6 top-6 z-10 flex items-center gap-2 text-white/90"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
          <Stethoscope size={16} />
        </span>
        <span className="font-display text-sm font-semibold">PocketDoc</span>
      </Link>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16">
        <h1 className="mb-8 font-display text-4xl font-semibold text-white drop-shadow-sm md:text-5xl">
          {title}
        </h1>
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

export function AuthInput({
  label,
  type = "text",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <input
      aria-label={label}
      placeholder={label}
      type={type}
      className="glass-panel w-full rounded-xl border border-white/40 px-5 py-4 text-sm font-medium text-white placeholder:text-white/80 outline-none transition-colors focus:border-white focus:bg-white/20"
      {...props}
    />
  );
}
