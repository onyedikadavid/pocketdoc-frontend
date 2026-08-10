import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;

  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: { include: { user: { select: { name: true, avatarUrl: true } } } },
        patient: { include: { user: { select: { name: true } } } },
        consultation: true,
      },
    });

    if (!appointment) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });

    const owns =
      (session.role === "PATIENT" && appointment.patientId === session.profileId) ||
      (session.role === "DOCTOR" && appointment.doctorId === session.profileId);
    if (!owns) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

    return NextResponse.json(appointment);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load appointment." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;

  try {
    const body = await req.json();
    const { status } = body as { status?: string };
    const allowed = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
    if (!status || !allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });

    const owns =
      (session.role === "PATIENT" && appointment.patientId === session.profileId) ||
      (session.role === "DOCTOR" && appointment.doctorId === session.profileId);
    if (!owns) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: status as any },
    });

    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update appointment." },
      { status: 500 }
    );
  }
}
