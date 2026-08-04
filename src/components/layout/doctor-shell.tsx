import Link from "next/link";
import { LayoutGrid, Video, Wallet, Stethoscope, Bell } from "lucide-react";
import { Container } from "@/components/ui/container";

const navItems = [
  { href: "/doctor/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/doctor/consultation/apt_1", label: "Consultation", icon: Video },
  { href: "/doctor/dashboard", label: "Earnings", icon: Wallet },
];

export function DoctorShell({ children, active }: { children: React.ReactNode; active?: string }) {
  return (
    <div className="min-h-screen bg-navy-900">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
        <Container className="flex h-16 items-center justify-between">
          <Link href="/doctor/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <Stethoscope size={16} />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-semibold text-white">PocketDoc</p>
              <p className="text-[10px] uppercase tracking-widest text-white/40">Doctor Portal</p>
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
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
              <Bell size={16} />
            </button>
            <img
              src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=64&h=64&fit=crop&crop=faces"
              alt="Dr. Amara Chukwu"
              className="h-9 w-9 rounded-full object-cover"
            />
          </div>
        </Container>
      </header>
      <Container className="py-8">{children}</Container>
    </div>
  );
}
