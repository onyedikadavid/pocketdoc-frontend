import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// Simple placeholder pricing since there's no drug-price catalog yet:
// ₦2,500 per line item + a flat ₦800 delivery fee. Swap for real pricing
// once medications have a price field / catalog.
const PRICE_PER_ITEM = 2500;
const DELIVERY_FEE = 800;

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    const where = session.role === "PATIENT" ? { patientId: session.profileId ?? "" } : {};
    // Pharmacy accounts see the full order board (single-pharmacy-network demo);
    // once multi-pharmacy routing exists, filter by pharmacyId here too.

    const orders = await prisma.order.findMany({
      where,
      include: {
        patient: { include: { user: { select: { name: true } } } },
        prescription: true,
        pharmacy: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not load orders." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.profileId) {
    return NextResponse.json({ error: "Log in as a patient to place an order." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { prescriptionId, deliveryAddress } = body as { prescriptionId: string; deliveryAddress: string };

    if (!prescriptionId || !deliveryAddress) {
      return NextResponse.json({ error: "prescriptionId and deliveryAddress are required." }, { status: 400 });
    }

    const prescription = await prisma.prescription.findUnique({ where: { id: prescriptionId } });
    if (!prescription || prescription.patientId !== session.profileId) {
      return NextResponse.json({ error: "Prescription not found." }, { status: 404 });
    }

    const existingOrder = await prisma.order.findUnique({ where: { prescriptionId } });
    if (existingOrder) {
      return NextResponse.json({ error: "This prescription has already been ordered." }, { status: 409 });
    }

    const meds = prescription.medications as { name: string; dosage: string }[];
    const items = meds.map((m) => ({ name: `${m.name} ${m.dosage}`, qty: 1, price: PRICE_PER_ITEM }));
    const total = items.length * PRICE_PER_ITEM + DELIVERY_FEE;

    const order = await prisma.order.create({
      data: {
        patientId: session.profileId,
        prescriptionId,
        items,
        total,
        deliveryAddress,
        status: "PENDING",
      },
    });

    await prisma.prescription.update({ where: { id: prescriptionId }, data: { status: "FULFILLED" } });

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create order." },
      { status: 500 }
    );
  }
}
