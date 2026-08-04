import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const specialty = searchParams.get("specialty");
  const q = searchParams.get("q");

  try {
    const doctors = await prisma.doctorProfile.findMany({
      where: {
        ...(specialty && specialty !== "All" ? { specialty } : {}),
        ...(q ? { user: { name: { contains: q, mode: "insensitive" } } } : {}),
      },
      include: { user: { select: { name: true, avatarUrl: true } } },
      orderBy: { rating: "desc" },
    });
    return NextResponse.json(doctors);
  } catch (err) {
    return NextResponse.json(
      { error: "Database not connected yet. Set DATABASE_URL and run `npx prisma migrate dev`." },
      { status: 503 }
    );
  }
}
