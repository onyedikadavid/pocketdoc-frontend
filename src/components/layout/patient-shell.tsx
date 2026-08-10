import Link from "next/link";
import {
  LayoutGrid,
  ScanLine,
  Stethoscope,
  Pill,
  FileText,
  Bell,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { LogoutButton } from "@/components/layout/logout-button";

const navItems = [
  { href: "/patient/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/patient/scanner", label: "AI Scanner", icon: ScanLine },
  { href: "/patient/doctors", label: "Find Doctors", icon: Stethoscope },
  { href: "/patient/pharmacy", label: "E-Pharmacy", icon: Pill },
  { href: "/patient/records", label: "Health Records", icon: FileText },
];

export function PatientShell({
  children,
  active,
  userName,
}: {
  children: React.ReactNode;
  active?: string;
  userName?: string;
}) {
  return (
    <div className="min-h-screen bg-mist-100">
      <header className="sticky top-0 z-40 border-b border-pine-100 bg-white">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pine-700 text-white">
              <Stethoscope size={16} />
            </span>
            <span className="font-display text-base font-semibold text-ink-900">PocketDoc</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active === item.label
                    ? "bg-pine-50 text-pine-700"
                    : "text-ink-700/70 hover:bg-mist-200"
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {userName && (
              <span className="hidden text-sm font-medium text-ink-700 sm:inline">{userName}</span>
            )}
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-mist-200 text-ink-700">
              <Bell size={16} />
            </button>
            <LogoutButton />
          </div>
        </Container>
        <div className="flex gap-1 overflow-x-auto border-t border-pine-100 px-4 py-2 md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                active === item.label ? "bg-pine-50 text-pine-700" : "text-ink-700/70"
              }`}
            >
              <item.icon size={14} />
              {item.label}
            </Link>
          ))}
        </div>
      </header>
      <Container className="py-8">{children}</Container>
    </div>
  );
}
