import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientShell } from "@/components/layout/patient-shell";
import { RecordsClient } from "@/components/patient/records-client";

export const dynamic = "force-dynamic";

export default async function RecordsPage() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") redirect("/auth/login");

  const patientId = session.profileId ?? "";

  const [scans, profile] = await Promise.all([
    prisma.scan.findMany({ where: { patientId }, orderBy: { createdAt: "desc" } }),
    prisma.patientProfile.findUnique({ where: { id: patientId } }),
  ]);

  const formattedScans = scans.map((s) => {
    const preds = s.predictions as { label?: string; class_name?: string }[];
    return {
      id: s.id,
      imageUrl: s.imageUrl,
      topLabel: preds?.[0]?.class_name ?? preds?.[0]?.label ?? "Scan result",
      triageLevel: s.triageLevel,
      createdAt: new Date(s.createdAt).toLocaleDateString(),
    };
  });

  return (
    <PatientShell active="Health Records" userName={session.name}>
      <h1 className="font-display text-2xl font-medium text-ink-900">Health records</h1>
      <p className="mt-1 text-sm text-ink-700/70">Your scans, documents, and account, all in one place.</p>
      <RecordsClient
        scans={formattedScans}
        name={session.name}
        email={session.email}
        profile={{
          age: profile?.age ?? null,
          gender: profile?.gender ?? null,
          allergies: profile?.allergies ?? [],
          chronicConditions: profile?.chronicConditions ?? [],
          emergencyContact: profile?.emergencyContact ?? null,
          emergencyPhone: profile?.emergencyPhone ?? null,
        }}
      />
    </PatientShell>
  );
}
