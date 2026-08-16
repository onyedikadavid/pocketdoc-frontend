import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ScanLine,
  Stethoscope,
  Pill,
  CalendarClock,
  Activity,
  HeartPulse,
  ArrowRight,
  Thermometer,
  Droplets,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PatientDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") redirect("/auth/login");

  const patientId = session.profileId ?? "";

  const [upcoming, recentScans, completedAppointments, activePrescriptions] = await Promise.all([
    prisma.appointment.findFirst({
      where: { patientId, status: { in: ["PENDING", "CONFIRMED"] } },
      include: { doctor: { include: { user: { select: { name: true } } } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.scan.findMany({ where: { patientId }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.appointment.findMany({
      where: { patientId, status: "COMPLETED" },
      include: { doctor: { include: { user: { select: { name: true } } } } },
      orderBy: { scheduledAt: "desc" },
      take: 3,
    }),
    prisma.prescription.findMany({ where: { patientId, status: "ACTIVE" }, take: 3 }),
  ]);

  const firstName = session.name.split(" ")[0];

  return (
    <PatientShell active="Dashboard" userName={session.name}>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-medium text-ink-900">Welcome back, {firstName}</h1>
        <p className="text-sm text-ink-700/70">Here&apos;s what&apos;s happening with your health today.</p>
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link href="/patient/scanner" className="group">
          <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
              <ScanLine size={20} />
            </span>
            <div className="mt-6">
              <p className="font-medium text-ink-900">New AI Scan</p>
              <p className="mt-1 text-sm text-ink-700/60">Check a skin concern now</p>
            </div>
            <ArrowRight size={16} className="mt-4 text-pine-600 transition-transform group-hover:translate-x-1" />
          </Card>
        </Link>
        <Link href="/patient/chatbot" className="group">
          <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
              <Stethoscope size={20} />
            </span>
            <div className="mt-6">
              <p className="font-medium text-ink-900">Talk to Doctor</p>
              <p className="mt-1 text-sm text-ink-700/60">Start with the AI assistant, then connect</p>
            </div>
            <ArrowRight size={16} className="mt-4 text-pine-600 transition-transform group-hover:translate-x-1" />
          </Card>
        </Link>
        <Link href="/patient/pharmacy" className="group">
          <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-coral-500/10 text-coral-600">
              <Pill size={20} />
            </span>
            <div className="mt-6">
              <p className="font-medium text-ink-900">My Prescriptions</p>
              <p className="mt-1 text-sm text-ink-700/60">{activePrescriptions.length} active · order refills</p>
            </div>
            <ArrowRight size={16} className="mt-4 text-pine-600 transition-transform group-hover:translate-x-1" />
          </Card>
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-ink-900">Upcoming appointment</h2>
              <Link href="/patient/doctors" className="text-sm font-medium text-pine-700">
                Book another
              </Link>
            </div>
            {upcoming ? (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-pine-100 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                    <CalendarClock size={18} />
                  </span>
                  <div>
                    <p className="font-medium text-ink-900">{upcoming.doctor.user.name}</p>
                    <p className="text-sm text-ink-700/60">
                      {upcoming.doctor.specialty} · {new Date(upcoming.scheduledAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <Button href={`/patient/consultation/${upcoming.id}`} size="sm">
                  Join
                </Button>
              </div>
            ) : (
              <p className="mt-4 text-sm text-ink-700/60">No upcoming appointments.</p>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-medium text-ink-900">Recent activity</h2>
            {recentScans.length === 0 && completedAppointments.length === 0 ? (
              <p className="mt-4 text-sm text-ink-700/60">
                Nothing yet — run a scan or book a consult to see activity here.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-4">
                {recentScans.map((s) => {
                  const preds = s.predictions as { label?: string; class_name?: string }[];
                  const topLabel = preds?.[0]?.class_name ?? preds?.[0]?.label ?? "Scan result";
                  return (
                    <li key={s.id} className="flex items-center gap-3">
                      <img src={s.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-ink-900">Scan result: {topLabel}</p>
                        <p className="text-xs text-ink-700/60">{new Date(s.createdAt).toLocaleDateString()}</p>
                      </div>
                      <Badge tone={s.triageLevel === "URGENT" ? "coral" : s.triageLevel === "MODERATE" ? "amber" : "pine"}>
                        {s.triageLevel.toLowerCase()}
                      </Badge>
                    </li>
                  );
                })}
                {completedAppointments.map((a) => (
                  <li key={a.id} className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-pine-50 text-pine-700">
                      <Stethoscope size={18} />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-ink-900">
                        Consultation with {a.doctor.user.name}
                      </p>
                      <p className="text-xs text-ink-700/60">{new Date(a.scheduledAt).toLocaleDateString()}</p>
                    </div>
                    <Badge tone="pine">completed</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="p-6">
            <h2 className="font-display text-lg font-medium text-ink-900">Health metrics</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-pine-50 p-4">
                <HeartPulse size={16} className="text-pine-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">—</p>
                <p className="text-xs text-ink-700/60">bpm resting</p>
              </div>
              <div className="rounded-xl bg-indigo-500/10 p-4">
                <Thermometer size={16} className="text-indigo-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">—</p>
                <p className="text-xs text-ink-700/60">temperature</p>
              </div>
              <div className="rounded-xl bg-coral-500/10 p-4">
                <Activity size={16} className="text-coral-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">{recentScans.length}</p>
                <p className="text-xs text-ink-700/60">recent scans</p>
              </div>
              <div className="rounded-xl bg-amber-100 p-4">
                <Droplets size={16} className="text-amber-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">—</p>
                <p className="text-xs text-ink-700/60">skin hydration</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-700/40">
              Vitals sync isn&apos;t connected yet — wire a wearable/device integration to populate these.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-medium text-ink-900">Active prescriptions</h2>
            {activePrescriptions.length === 0 ? (
              <p className="mt-4 text-sm text-ink-700/60">No active prescriptions.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {activePrescriptions.map((p) => {
                  const meds = p.medications as { name: string; dosage: string; frequency: string }[];
                  return (
                    <li key={p.id} className="rounded-xl border border-pine-100 p-3">
                      <p className="text-sm font-medium text-ink-900">{meds[0]?.name}</p>
                      <p className="text-xs text-ink-700/60">
                        {meds[0]?.dosage} · {meds[0]?.frequency}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
            <Button href="/patient/pharmacy" variant="secondary" size="sm" className="mt-4 w-full">
              View all
            </Button>
          </Card>
        </div>
      </div>
    </PatientShell>
  );
}
