import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const allowed = ["PENDING", "PROCESSING", "DISPATCHED", "DELIVERED", "CANCELLED"];

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "PHARMACY" || !session.profileId) {
    return NextResponse.json({ error: "Log in as a pharmacy to update orders." }, { status: 401 });
  }
  const { id } = await params;

  try {
    const { status } = (await req.json()) as { status?: string };
    if (!status || !allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status: status as any, pharmacyId: session.profileId },
    });

    return NextResponse.json(order);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update order." },
      { status: 500 }
    );
  }
}
