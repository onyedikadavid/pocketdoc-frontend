import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// Single scan lookup — used to prefill the pre-consultation chatbot with
// scan context, and by the doctor consultation page to show a linked scan.
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id } = await params;

  try {
    const scan = await prisma.scan.findUnique({ where: { id } });
    if (!scan) return NextResponse.json({ error: "Scan not found." }, { status: 404 });

    let owns = session.role === "PATIENT" && scan.patientId === session.profileId;

    if (!owns && session.role === "DOCTOR" && session.profileId) {
      // A doctor may view a scan only if they have an appointment with that patient.
      const linkedAppointment = await prisma.appointment.findFirst({
        where: { doctorId: session.profileId, patientId: scan.patientId },
      });
      owns = !!linkedAppointment;
    }

    if (!owns) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

    return NextResponse.json(scan);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load scan." },
      { status: 500 }
    );
  }
}
