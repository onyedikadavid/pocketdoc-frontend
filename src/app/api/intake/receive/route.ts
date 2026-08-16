import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Server-to-server webhook. Called by the FastAPI backend's POST /intake/transfer
// (see intake.py) once the pre-consultation agent generates a structured intake
// summary for an appointment that already exists. Authenticated with a shared
// secret rather than a user session, since the caller is a backend service, not
// a browser.
//
// Set INTAKE_WEBHOOK_SECRET in this app's .env to the SAME value configured
// in the FastAPI service's environment.

export async function POST(req: NextRequest) {
  const secret = req.headers.get("X-Intake-Secret");
  const expected = process.env.INTAKE_WEBHOOK_SECRET;

  if (!expected) {
    return NextResponse.json(
      { error: "INTAKE_WEBHOOK_SECRET is not set on this app." },
      { status: 501 }
    );
  }
  if (!secret || secret !== expected) {
    return NextResponse.json({ error: "Invalid or missing secret." }, { status: 401 });
  }

  try {
    const { appointmentId, intakeSummary } = await req.json();
    if (!appointmentId || !intakeSummary) {
      return NextResponse.json({ error: "appointmentId and intakeSummary are required." }, { status: 400 });
    }

    const existing = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!existing) {
      return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }

    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { intakeSummary },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save intake summary." },
      { status: 500 }
    );
  }
}
