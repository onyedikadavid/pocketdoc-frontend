import Link from "next/link";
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
import { mockAppointments, mockPrescriptions, mockScanHistory } from "@/lib/mock-data";

export default function PatientDashboardPage() {
  const upcoming = mockAppointments.find((a) => a.status === "confirmed");

  return (
    <PatientShell active="Dashboard">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-medium text-ink-900">Welcome back, Da</h1>
        <p className="text-sm text-ink-700/70">Here's what's happening with your health today.</p>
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
        <Link href="/patient/doctors" className="group">
          <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
              <Stethoscope size={20} />
            </span>
            <div className="mt-6">
              <p className="font-medium text-ink-900">Talk to Doctor</p>
              <p className="mt-1 text-sm text-ink-700/60">Chat or video, 24/7</p>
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
              <p className="mt-1 text-sm text-ink-700/60">{mockPrescriptions.filter(p=>p.status==="active").length} active · order refills</p>
            </div>
            <ArrowRight size={16} className="mt-4 text-pine-600 transition-transform group-hover:translate-x-1" />
          </Card>
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Appointments + activity */}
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
                    <p className="font-medium text-ink-900">{upcoming.doctorName}</p>
                    <p className="text-sm text-ink-700/60">{upcoming.specialty} · {upcoming.scheduledAt}</p>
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
            <ul className="mt-4 flex flex-col gap-4">
              {mockScanHistory.map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <img src={s.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink-900">
                      Scan result: {s.predictions[0].label}
                    </p>
                    <p className="text-xs text-ink-700/60">{s.createdAt}</p>
                  </div>
                  <Badge tone={s.triageLevel === "urgent" ? "coral" : "amber"}>{s.triageLevel}</Badge>
                </li>
              ))}
              {mockAppointments.filter(a=>a.status==="completed").map((a) => (
                <li key={a.id} className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-pine-50 text-pine-700">
                    <Stethoscope size={18} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink-900">
                      Consultation with {a.doctorName}
                    </p>
                    <p className="text-xs text-ink-700/60">{a.scheduledAt}</p>
                  </div>
                  <Badge tone="pine">completed</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Health metrics */}
        <div className="flex flex-col gap-6">
          <Card className="p-6">
            <h2 className="font-display text-lg font-medium text-ink-900">Health metrics</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-pine-50 p-4">
                <HeartPulse size={16} className="text-pine-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">72</p>
                <p className="text-xs text-ink-700/60">bpm resting</p>
              </div>
              <div className="rounded-xl bg-indigo-500/10 p-4">
                <Thermometer size={16} className="text-indigo-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">36.7°</p>
                <p className="text-xs text-ink-700/60">temperature</p>
              </div>
              <div className="rounded-xl bg-coral-500/10 p-4">
                <Activity size={16} className="text-coral-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">2</p>
                <p className="text-xs text-ink-700/60">scans this month</p>
              </div>
              <div className="rounded-xl bg-amber-100 p-4">
                <Droplets size={16} className="text-amber-600" />
                <p className="mt-2 font-mono text-lg font-semibold text-ink-900">Normal</p>
                <p className="text-xs text-ink-700/60">skin hydration</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-medium text-ink-900">Active prescriptions</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {mockPrescriptions.filter((p) => p.status === "active").map((p) => (
                <li key={p.id} className="rounded-xl border border-pine-100 p-3">
                  <p className="text-sm font-medium text-ink-900">{p.medications[0].name}</p>
                  <p className="text-xs text-ink-700/60">
                    {p.medications[0].dosage} · {p.medications[0].frequency}
                  </p>
                </li>
              ))}
            </ul>
            <Button href="/patient/pharmacy" variant="secondary" size="sm" className="mt-4 w-full">
              View all
            </Button>
          </Card>
        </div>
      </div>
    </PatientShell>
  );
}
