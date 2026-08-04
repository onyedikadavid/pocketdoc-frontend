import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const patientId = searchParams.get("patientId");

  try {
    const orders = await prisma.order.findMany({
      where: patientId ? { patientId } : undefined,
      include: { pharmacy: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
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
    const { patientId, prescriptionId, items, total, deliveryAddress } = body;

    const order = await prisma.order.create({
      data: { patientId, prescriptionId, items, total, deliveryAddress },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create order." },
      { status: 500 }
    );
  }
}
