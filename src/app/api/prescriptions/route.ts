import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get("patientId");

  try {
    const prescriptions = await prisma.prescription.findMany({
      where: patientId ? { patientId } : undefined,
      include: { doctor: { include: { user: { select: { name: true } } } } },
      orderBy: { issuedAt: "desc" },
    });
    return NextResponse.json(prescriptions);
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
    const { patientId, doctorId, consultationId, medications } = body;

    const prescription = await prisma.prescription.create({
      data: { patientId, doctorId, consultationId, medications },
    });

    return NextResponse.json(prescription, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create prescription." },
      { status: 500 }
    );
  }
}
