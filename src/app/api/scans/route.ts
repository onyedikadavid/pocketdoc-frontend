import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.profileId) {
    return NextResponse.json({ error: "Not signed in as a patient." }, { status: 401 });
  }

  try {
    const scans = await prisma.scan.findMany({
      where: { patientId: session.profileId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return NextResponse.json(scans);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load scan history." },
      { status: 500 }
    );
  }
}
