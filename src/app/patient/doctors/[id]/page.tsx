import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card } from "@/components/ui/card";
import { Star, Languages } from "lucide-react";
import { BookingPanel } from "@/components/patient/booking-panel";

export const dynamic = "force-dynamic";

export default async function DoctorProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ scanId?: string }>;
}) {
  const { id } = await params;
  const { scanId } = await searchParams;
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id },
    include: { user: { select: { name: true, avatarUrl: true } } },
  });
  if (!doctor) return notFound();

  const session = await getSession();

  return (
    <PatientShell active="Find Doctors" userName={session?.name}>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex gap-5">
            <img
              src={
                doctor.user.avatarUrl ??
                "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=256&h=256&fit=crop&crop=faces"
              }
              alt={doctor.user.name}
              className="h-24 w-24 rounded-2xl object-cover"
            />
            <div>
              <h1 className="font-display text-xl font-medium text-ink-900">{doctor.user.name}</h1>
              <p className="text-sm text-ink-700/60">{doctor.specialty}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-ink-700/60">
                <span className="flex items-center gap-1 text-amber-500">
                  <Star size={12} fill="currentColor" /> {doctor.rating.toFixed(1)} ({doctor.reviewCount} reviews)
                </span>
                <span>{doctor.yearsExp} years experience</span>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-ink-700/60">
                <Languages size={12} /> English
              </div>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-ink-700/80">
            {doctor.bio ?? "This doctor hasn't added a bio yet."}
          </p>
        </Card>

        <BookingPanel
          doctorId={doctor.id}
          fee={doctor.consultFee}
          isLoggedInPatient={session?.role === "PATIENT"}
          scanId={scanId}
        />
      </div>
    </PatientShell>
  );
}
