import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DoctorShell } from "@/components/layout/doctor-shell";
import { DoctorConsultationClient } from "@/components/doctor/consultation-client";

export const dynamic = "force-dynamic";

export default async function DoctorConsultationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") redirect("/auth/login");

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { patient: { include: { user: { select: { name: true } } } } },
  });

  if (!appointment || appointment.doctorId !== session.profileId) return notFound();

  await prisma.appointment.update({
    where: { id },
    data: { status: appointment.status === "PENDING" || appointment.status === "CONFIRMED" ? "IN_PROGRESS" : appointment.status },
  });

  const lastScan = await prisma.scan.findFirst({
    where: { patientId: appointment.patientId },
    orderBy: { createdAt: "desc" },
  });

  let scanSummary: string | null = null;
  if (lastScan) {
    const preds = lastScan.predictions as { label?: string; class_name?: string; confidence: number }[];
    const top = preds?.[0];
    if (top) {
      const label = top.class_name ?? top.label;
      scanSummary = `${label} — ${Math.round(top.confidence * 100)}% confidence, ${lastScan.triageLevel.toLowerCase()} triage`;
    }
  }

  return (
    <DoctorShell userName={session.name}>
      <DoctorConsultationClient
        appointmentId={appointment.id}
        patientId={appointment.patientId}
        patientName={appointment.patient.user.name}
        patientAge={appointment.patient.age}
        patientGender={appointment.patient.gender}
        patientAllergies={appointment.patient.allergies}
        patientConditions={appointment.patient.chronicConditions}
        scanSummary={scanSummary}
      />
    </DoctorShell>
  );
}
