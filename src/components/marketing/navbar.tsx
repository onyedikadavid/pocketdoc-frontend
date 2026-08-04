"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Stethoscope } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

const links = [
  { href: "#services", label: "Services" },
  { href: "#scanner", label: "AI Scanner" },
  { href: "#doctors", label: "Find Doctors" },
  { href: "#how-it-works", label: "How It Works" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-pine-100/60 bg-mist-100/80 backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-700 text-white">
            <Stethoscope size={18} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink-900">
            PocketDoc
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-ink-700 hover:text-pine-700">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button href="/auth/login" variant="ghost" size="sm">
            Log in
          </Button>
          <Button href="/auth/role" variant="primary" size="sm">
            Get started
          </Button>
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </Container>

      {open && (
        <div className="border-t border-pine-100 bg-mist-100 px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium text-ink-700">
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-3">
              <Button href="/auth/login" variant="secondary" size="sm" className="flex-1">
                Log in
              </Button>
              <Button href="/auth/role" variant="primary" size="sm" className="flex-1">
                Get started
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
