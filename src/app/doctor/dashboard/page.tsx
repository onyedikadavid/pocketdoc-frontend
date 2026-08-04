import { DoctorShell } from "@/components/layout/doctor-shell";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Users,
  Wallet,
  TrendingUp,
  Video,
  MessageSquare,
  Star,
} from "lucide-react";

const schedule = [
  { time: "2:10 PM", patient: "Chidera N.", type: "chat", reason: "Follow-up" },
  { time: "3:40 PM", patient: "Bayo A.", type: "video", reason: "Skin rash — AI flagged moderate" },
  { time: "5:20 PM", patient: "Grace O.", type: "video", reason: "New consultation" },
];

const queue = [
  { name: "Bayo A.", waiting: "2 min", triage: "Moderate" },
  { name: "Ifeoma K.", waiting: "6 min", triage: "Low" },
];

export default function DoctorDashboardPage() {
  return (
    <DoctorShell active="Dashboard">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-white">Good afternoon, Dr. Chukwu</h1>
          <p className="mt-1 text-sm text-white/50">You have 3 consultations scheduled today.</p>
        </div>
        <Button variant="coral" size="md">
          Go online
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <Users size={18} />
          </span>
          <p className="mt-4 font-mono text-2xl font-semibold text-white">128</p>
          <p className="text-xs text-white/50">Patients this month</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-500/20 text-pine-300">
            <Wallet size={18} />
          </span>
          <p className="mt-4 font-mono text-2xl font-semibold text-white">₦612,000</p>
          <p className="text-xs text-white/50">Earnings this month</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <Star size={18} />
          </span>
          <p className="mt-4 font-mono text-2xl font-semibold text-white">4.9</p>
          <p className="text-xs text-white/50">Average rating, 312 reviews</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-medium text-white">Today's schedule</h2>
          <ul className="mt-4 divide-y divide-white/10">
            {schedule.map((s) => (
              <li key={s.time} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70">
                    {s.type === "video" ? <Video size={14} /> : <MessageSquare size={14} />}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{s.patient}</p>
                    <p className="text-xs text-white/50">{s.reason}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-white/50">
                    <Clock size={12} /> {s.time}
                  </span>
                  <Button href="/doctor/consultation/apt_1" size="sm" variant="outline-light">
                    Start
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-medium text-white">Live queue</h2>
            <span className="flex items-center gap-1 text-xs text-pine-300">
              <TrendingUp size={12} /> {queue.length} waiting
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {queue.map((q) => (
              <li key={q.name} className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-white">{q.name}</p>
                  <span className="text-xs text-white/40">{q.waiting}</span>
                </div>
                <p className="mt-1 text-xs text-white/50">AI triage: {q.triage}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DoctorShell>
  );
}
