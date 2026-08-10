import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DoctorShell } from "@/components/layout/doctor-shell";
import { Button } from "@/components/ui/button";
import { Clock, Users, Wallet, TrendingUp, Video, MessageSquare, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DoctorDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") redirect("/auth/login");

  const doctorId = session.profileId ?? "";

  const [doctorProfile, upcoming, queue, completedThisMonth, uniquePatients] = await Promise.all([
    prisma.doctorProfile.findUnique({ where: { id: doctorId } }),
    prisma.appointment.findMany({
      where: { doctorId, status: { in: ["CONFIRMED", "IN_PROGRESS"] } },
      include: { patient: { include: { user: { select: { name: true } } } } },
      orderBy: { scheduledAt: "asc" },
      take: 6,
    }),
    prisma.appointment.findMany({
      where: { doctorId, status: "PENDING" },
      include: { patient: { include: { user: { select: { name: true } } } } },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    prisma.appointment.findMany({
      where: {
        doctorId,
        status: "COMPLETED",
        scheduledAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
      select: { fee: true },
    }),
    prisma.appointment.findMany({ where: { doctorId }, distinct: ["patientId"], select: { patientId: true } }),
  ]);

  const earnings = completedThisMonth.reduce((sum, a) => sum + a.fee, 0);
  const firstName = session.name.split(" ")[0];

  return (
    <DoctorShell active="Dashboard" userName={session.name}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-white">Good day, {firstName}</h1>
          <p className="mt-1 text-sm text-white/50">
            {upcoming.length} consultation{upcoming.length === 1 ? "" : "s"} scheduled.
          </p>
        </div>
        <Button variant="coral" size="md">
          {doctorProfile?.available ? "Online" : "Go online"}
        </Button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
            <Users size={18} />
          </span>
          <p className="mt-4 font-mono text-2xl font-semibold text-white">{uniquePatients.length}</p>
          <p className="text-xs text-white/50">Total patients</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-500/20 text-pine-300">
            <Wallet size={18} />
          </span>
          <p className="mt-4 font-mono text-2xl font-semibold text-white">₦{earnings.toLocaleString()}</p>
          <p className="text-xs text-white/50">Earnings this month</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <Star size={18} />
          </span>
          <p className="mt-4 font-mono text-2xl font-semibold text-white">
            {(doctorProfile?.rating ?? 0).toFixed(1)}
          </p>
          <p className="text-xs text-white/50">Average rating, {doctorProfile?.reviewCount ?? 0} reviews</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-medium text-white">Schedule</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-white/40">No upcoming consultations.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {upcoming.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70">
                      {s.type === "VIDEO" ? <Video size={14} /> : <MessageSquare size={14} />}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">{s.patient.user.name}</p>
                      <p className="text-xs text-white/50">{s.reason ?? "Consultation"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-xs text-white/50">
                      <Clock size={12} /> {new Date(s.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <Button href={`/doctor/consultation/${s.id}`} size="sm" variant="outline-light">
                      Start
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-medium text-white">Pending requests</h2>
            <span className="flex items-center gap-1 text-xs text-pine-300">
              <TrendingUp size={12} /> {queue.length} waiting
            </span>
          </div>
          {queue.length === 0 ? (
            <p className="mt-4 text-sm text-white/40">Nothing pending.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {queue.map((q) => (
                <li key={q.id} className="rounded-xl bg-white/5 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-white">{q.patient.user.name}</p>
                    <span className="text-xs text-white/40">{q.type.toLowerCase()}</span>
                  </div>
                  <p className="mt-1 text-xs text-white/50">{q.reason ?? "New request"}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DoctorShell>
  );
}
