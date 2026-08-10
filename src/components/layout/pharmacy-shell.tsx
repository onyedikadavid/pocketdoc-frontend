import Link from "next/link";
import { LayoutGrid, PackageCheck, Truck, Pill, Bell } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LogoutButton } from "@/components/layout/logout-button";

const navItems = [
  { href: "/pharmacy/dashboard", label: "Queue", icon: LayoutGrid },
  { href: "/pharmacy/dashboard", label: "Fulfillment", icon: PackageCheck },
  { href: "/pharmacy/dashboard", label: "Dispatch", icon: Truck },
];

export function PharmacyShell({
  children,
  active,
  userName,
}: {
  children: React.ReactNode;
  active?: string;
  userName?: string;
}) {
  return (
    <div className="min-h-screen bg-navy-900">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/pharmacy/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-500 text-white">
              <Pill size={16} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold text-white">PocketDoc</p>
              <p className="text-[10px] uppercase tracking-widest text-white/40">Pharmacy Portal</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active === item.label ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5"
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {userName && <span className="hidden text-sm font-medium text-white/80 sm:inline">{userName}</span>}
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
              <Bell size={16} />
            </button>
            <LogoutButton light />
          </div>
        </Container>
      </header>
      <Container className="py-8">{children}</Container>
    </div>
  );
}
