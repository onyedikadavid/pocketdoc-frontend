import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR" || !session.profileId) {
    return NextResponse.json({ error: "Not signed in as a doctor." }, { status: 401 });
  }
  const profile = await prisma.doctorProfile.findUnique({
    where: { id: session.profileId },
    include: { user: { select: { name: true, email: true, avatarUrl: true } } },
  });
  return NextResponse.json(profile);
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR" || !session.profileId) {
    return NextResponse.json({ error: "Not signed in as a doctor." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { specialty, bio, yearsExp, consultFee, available, licenseNo } = body;

    const profile = await prisma.doctorProfile.update({
      where: { id: session.profileId },
      data: {
        ...(specialty !== undefined && { specialty }),
        ...(bio !== undefined && { bio }),
        ...(yearsExp !== undefined && { yearsExp: Number(yearsExp) }),
        ...(consultFee !== undefined && { consultFee: Number(consultFee) }),
        ...(available !== undefined && { available: Boolean(available) }),
        ...(licenseNo !== undefined && { licenseNo }),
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
