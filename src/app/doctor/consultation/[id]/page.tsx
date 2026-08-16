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
    include: {
      patient: { include: { user: { select: { name: true } } } },
      scan: true,
    },
  });

  if (!appointment || appointment.doctorId !== session.profileId) return notFound();

  await prisma.appointment.update({
    where: { id },
    data: { status: appointment.status === "PENDING" || appointment.status === "CONFIRMED" ? "IN_PROGRESS" : appointment.status },
  });

  // Prefer the scan explicitly linked to this appointment (the patient chose
  // to attach it via "Connect to a doctor" on the scan result page). Fall
  // back to their most recent scan only if none was explicitly linked, so
  // there's still some clinical context to show.
  const scan = appointment.scan ?? (await prisma.scan.findFirst({
    where: { patientId: appointment.patientId },
    orderBy: { createdAt: "desc" },
  }));

  let scanSummary: string | null = null;
  let heatmapImage: string | null = null;
  let scanImageUrl: string | null = null;
  let insightsMeaning: string | null = null;

  if (scan) {
    const preds = scan.predictions as { label?: string; class_name?: string; confidence: number }[];
    const top = preds?.[0];
    if (top) {
      const label = top.class_name ?? top.label;
      scanSummary = `${label} — ${Math.round(top.confidence * 100)}% confidence, ${scan.triageLevel.toLowerCase()} triage`;
    }
    heatmapImage = scan.heatmapImage;
    scanImageUrl = scan.imageUrl;
    const insights = scan.insights as { meaning?: string } | null;
    insightsMeaning = insights?.meaning ?? null;
  }

  const intakeSummary = appointment.intakeSummary as {
    chief_complaint: string;
    symptom_duration: string;
    severity_scale: string;
    suspected_category: string;
    summary_notes: string;
  } | null;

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
        scanImageUrl={scanImageUrl}
        heatmapImage={heatmapImage}
        insightsMeaning={insightsMeaning}
        reason={appointment.reason}
        intakeSummary={intakeSummary}
      />
    </DoctorShell>
  );
}
