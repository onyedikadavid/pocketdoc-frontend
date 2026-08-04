import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get("patientId");

  try {
    const appointments = await prisma.appointment.findMany({
      where: patientId ? { patientId } : undefined,
      include: { doctor: { include: { user: { select: { name: true } } } } },
      orderBy: { scheduledAt: "asc" },
    });
    return NextResponse.json(appointments);
  } catch {
    return NextResponse.json(
      { error: "Database not connected yet. Set DATABASE_URL and run `npx prisma migrate dev`." },
      { status: 503 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patientId, doctorId, type, scheduledAt, fee, reason } = body;

    const appointment = await prisma.appointment.create({
      data: { patientId, doctorId, type, scheduledAt: new Date(scheduledAt), fee, reason },
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create appointment." },
      { status: 500 }
    );
  }
}
