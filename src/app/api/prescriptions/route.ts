import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const where =
      session.role === "PATIENT"
        ? { patientId: session.profileId ?? "" }
        : session.role === "DOCTOR"
        ? { doctorId: session.profileId ?? "" }
        : {};

    const prescriptions = await prisma.prescription.findMany({
      where,
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        patient: { include: { user: { select: { name: true } } } },
        order: true,
      },
      orderBy: { issuedAt: "desc" },
    });
    return NextResponse.json(prescriptions);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load prescriptions." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR" || !session.profileId) {
    return NextResponse.json({ error: "Log in as a doctor to issue a prescription." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { patientId, appointmentId, medications, labTests } = body as {
      patientId: string;
      appointmentId?: string;
      medications: { name: string; dosage: string; frequency: string; duration: string }[];
      labTests?: string[];
    };

    if (!patientId || !medications?.length) {
      return NextResponse.json({ error: "patientId and at least one medication are required." }, { status: 400 });
    }

    let consultationId: string | undefined;

    if (appointmentId) {
      const consultation = await prisma.consultation.upsert({
        where: { appointmentId },
        update: {
          summary: `Consultation completed. ${medications.length} medication(s) prescribed.`,
          endedAt: new Date(),
        },
        create: {
          appointmentId,
          summary: `Consultation completed. ${medications.length} medication(s) prescribed.`,
          startedAt: new Date(),
          endedAt: new Date(),
        },
      });
      consultationId = consultation.id;

      if (labTests?.length) {
        await prisma.labOrder.createMany({
          data: labTests.map((testName) => ({ consultationId: consultation.id, testName })),
        });
      }

      await prisma.appointment.update({ where: { id: appointmentId }, data: { status: "COMPLETED" } });
    }

    const prescription = await prisma.prescription.create({
      data: {
        patientId,
        doctorId: session.profileId,
        consultationId,
        medications,
        status: "ACTIVE",
      },
    });

    return NextResponse.json(prescription, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create prescription." },
      { status: 500 }
    );
  }
}
