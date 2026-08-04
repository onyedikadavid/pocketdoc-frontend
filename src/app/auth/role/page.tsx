import Link from "next/link";
import { Container } from "@/components/ui/container";
import { User, Stethoscope, Pill, ArrowRight } from "lucide-react";

const roles = [
  {
    href: "/auth/signup?role=patient",
    icon: User,
    title: "Patient",
    desc: "Scan symptoms, consult specialists, and order prescriptions.",
  },
  {
    href: "/auth/signup?role=doctor",
    icon: Stethoscope,
    title: "Medical Doctor",
    desc: "Manage your schedule, see patients, and issue prescriptions.",
  },
  {
    href: "/auth/signup?role=pharmacy",
    icon: Pill,
    title: "Pharmacy Provider",
    desc: "Fulfill prescriptions and dispatch deliveries.",
  },
];

export default function RoleSelectionPage() {
  return (
    <div className="flex min-h-screen items-center bg-pine-900 py-16">
      <Container className="max-w-3xl">
        <div className="text-center">
          <span className="font-display text-lg font-semibold text-white">PocketDoc</span>
          <h1 className="mt-4 font-display text-3xl font-medium text-white md:text-4xl">
            How will you be using PocketDoc?
          </h1>
          <p className="mt-2 text-pine-100/70">Choose a role to continue.</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {roles.map((r) => (
            <Link
              key={r.title}
              href={r.href}
              className="group flex flex-col rounded-2xl border border-white/15 bg-white/5 p-6 transition-colors hover:bg-white/10"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-300/20 text-pine-200">
                <r.icon size={20} />
              </span>
              <h3 className="mt-5 font-display text-lg font-medium text-white">{r.title}</h3>
              <p className="mt-2 flex-1 text-sm text-pine-100/60">{r.desc}</p>
              <span className="mt-4 flex items-center gap-1 text-sm font-medium text-pine-200">
                Continue <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-pine-100/60">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-medium text-white underline">
            Sign in
          </Link>
        </p>
      </Container>
    </div>
  );
}
