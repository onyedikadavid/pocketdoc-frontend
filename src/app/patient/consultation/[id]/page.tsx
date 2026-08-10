import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientShell } from "@/components/layout/patient-shell";
import { ConsultationClient } from "@/components/patient/consultation-client";

export const dynamic = "force-dynamic";

export default async function ConsultationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "PATIENT") redirect("/auth/login");

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      doctor: { include: { user: { select: { name: true, avatarUrl: true } } } },
      consultation: { include: { prescriptions: true } },
    },
  });

  if (!appointment || appointment.patientId !== session.profileId) return notFound();

  const prescription = appointment.consultation?.prescriptions?.[0];

  return (
    <PatientShell userName={session.name}>
      <ConsultationClient
        appointmentId={appointment.id}
        doctorName={appointment.doctor.user.name}
        doctorAvatar={
          appointment.doctor.user.avatarUrl ??
          "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&q=80"
        }
        specialty={appointment.doctor.specialty}
        isCompleted={appointment.status === "COMPLETED"}
        summary={appointment.consultation?.summary ?? null}
        medications={(prescription?.medications as any[]) ?? []}
      />
    </PatientShell>
  );
}
