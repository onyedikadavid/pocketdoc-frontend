import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.profileId) {
    return NextResponse.json({ error: "Not signed in as a patient." }, { status: 401 });
  }
  const profile = await prisma.patientProfile.findUnique({ where: { id: session.profileId } });
  return NextResponse.json(profile);
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.profileId) {
    return NextResponse.json({ error: "Not signed in as a patient." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { age, gender, allergies, chronicConditions, emergencyContact, emergencyPhone, onboardingDone } = body;

    const profile = await prisma.patientProfile.update({
      where: { id: session.profileId },
      data: {
        ...(age !== undefined && { age: age ? Number(age) : null }),
        ...(gender !== undefined && { gender }),
        ...(allergies !== undefined && {
          allergies: Array.isArray(allergies) ? allergies : String(allergies).split(",").map((s) => s.trim()).filter(Boolean),
        }),
        ...(chronicConditions !== undefined && {
          chronicConditions: Array.isArray(chronicConditions)
            ? chronicConditions
            : String(chronicConditions).split(",").map((s) => s.trim()).filter(Boolean),
        }),
        ...(emergencyContact !== undefined && { emergencyContact }),
        ...(emergencyPhone !== undefined && { emergencyPhone }),
        ...(onboardingDone !== undefined && { onboardingDone }),
      },
    });

    return NextResponse.json(profile);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update profile." },
      { status: 500 }
    );
  }
}
