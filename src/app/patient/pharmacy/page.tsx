import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientShell } from "@/components/layout/patient-shell";
import { PharmacyClient } from "@/components/patient/pharmacy-client";

export const dynamic = "force-dynamic";

export default async function PharmacyPage() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") redirect("/auth/login");

  const patientId = session.profileId ?? "";

  const [prescriptions, orders] = await Promise.all([
    prisma.prescription.findMany({
      where: { patientId },
      include: { doctor: { include: { user: { select: { name: true } } } }, order: true },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.order.findMany({ where: { patientId }, orderBy: { createdAt: "desc" } }),
  ]);

  const formattedRx = prescriptions.map((rx) => ({
    id: rx.id,
    doctorName: rx.doctor.user.name,
    issuedAt: new Date(rx.issuedAt).toLocaleDateString(),
    status: rx.status,
    medications: rx.medications as { name: string; dosage: string; frequency: string; duration: string }[],
    hasOrder: !!rx.order,
  }));

  const formattedOrders = orders.map((o) => ({
    id: o.id,
    items: o.items as { name: string; qty: number; price: number }[],
    total: o.total,
    status: o.status,
    placedAt: new Date(o.createdAt).toLocaleDateString(),
    deliveryAddress: o.deliveryAddress,
  }));

  return (
    <PatientShell active="E-Pharmacy" userName={session.name}>
      <h1 className="font-display text-2xl font-medium text-ink-900">E-Pharmacy</h1>
      <p className="mt-1 text-sm text-ink-700/70">Prescriptions, checkout, and delivery — in one place.</p>
      <PharmacyClient prescriptions={formattedRx} orders={formattedOrders} />
    </PatientShell>
  );
}
