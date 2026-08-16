import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientShell } from "@/components/layout/patient-shell";
import { DoctorDiscoveryClient } from "@/components/patient/doctor-discovery-client";

export const dynamic = "force-dynamic";

export default async function DoctorDiscoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ scanId?: string }>;
}) {
  const session = await getSession();
  const { scanId } = await searchParams;

  const doctors = await prisma.doctorProfile.findMany({
    include: { user: { select: { name: true, avatarUrl: true } } },
    orderBy: { rating: "desc" },
  });

  const formatted = doctors.map((d) => ({
    id: d.id,
    name: d.user.name,
    specialty: d.specialty,
    avatarUrl:
      d.user.avatarUrl ??
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=256&h=256&fit=crop&crop=faces",
    rating: d.rating,
    reviewCount: d.reviewCount,
    yearsExp: d.yearsExp,
    consultFee: d.consultFee,
    available: d.available,
  }));

  return (
    <PatientShell active="Find Doctors" userName={session?.name}>
      <h1 className="font-display text-2xl font-medium text-ink-900">Find a doctor</h1>
      <p className="mt-1 text-sm text-ink-700/70">Board-certified specialists, available now.</p>
      <DoctorDiscoveryClient doctors={formatted} scanId={scanId} />
    </PatientShell>
  );
}
