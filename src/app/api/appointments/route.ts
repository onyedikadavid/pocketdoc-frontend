import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const where =
      session.role === "PATIENT"
        ? { patientId: session.profileId ?? "" }
        : session.role === "DOCTOR"
        ? { doctorId: session.profileId ?? "" }
        : {};

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        doctor: { include: { user: { select: { name: true, avatarUrl: true } } } },
        patient: { include: { user: { select: { name: true } } } },
      },
      orderBy: { scheduledAt: "asc" },
    });
    return NextResponse.json(appointments);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load appointments." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.profileId) {
    return NextResponse.json({ error: "Log in as a patient to book an appointment." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { doctorId, type, scheduledAt, fee, reason, scanId, intakeSummary } = body;

    if (!doctorId || !type) {
      return NextResponse.json({ error: "doctorId and type are required." }, { status: 400 });
    }

    // If a scanId was passed (patient clicked "Connect to a doctor" from a
    // scan result), verify it actually belongs to this patient before linking it.
    let verifiedScanId: string | undefined;
    if (scanId) {
      const scan = await prisma.scan.findUnique({ where: { id: scanId } });
      if (scan && scan.patientId === session.profileId) {
        verifiedScanId = scanId;
      }
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: session.profileId,
        doctorId,
        scanId: verifiedScanId,
        type: type === "video" ? "VIDEO" : "CHAT",
        status: "CONFIRMED",
        scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(),
        fee: fee ?? 0,
        reason,
        intakeSummary: intakeSummary ?? undefined,
      },
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create appointment." },
      { status: 500 }
    );
  }
}
