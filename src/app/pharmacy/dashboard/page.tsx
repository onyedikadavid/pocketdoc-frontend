import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PharmacyShell } from "@/components/layout/pharmacy-shell";
import { Badge } from "@/components/ui/card";
import { PharmacyDashboardClient } from "@/components/pharmacy/dashboard-client";

export const dynamic = "force-dynamic";

export default async function PharmacyDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "PHARMACY") redirect("/auth/login");

  const pharmacyProfile = await prisma.pharmacyProfile.findUnique({ where: { id: session.profileId ?? "" } });

  // Single-pharmacy-network demo: show the full order board, not just orders
  // already assigned to this pharmacy. Once multi-pharmacy routing exists,
  // filter by pharmacyId here.
  const orders = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "PROCESSING", "DISPATCHED"] } },
    include: { patient: { include: { user: { select: { name: true } } } } },
    orderBy: { createdAt: "asc" },
  });

  const formatted = orders.map((o) => ({
    id: o.id,
    patientName: o.patient.user.name,
    itemCount: (o.items as unknown[]).length,
    status: o.status,
    placedAt: new Date(o.createdAt).toLocaleString([], { hour: "2-digit", minute: "2-digit" }),
    deliveryAddress: o.deliveryAddress,
  }));

  return (
    <PharmacyShell active="Queue" userName={session.name}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-white">Pharmacy dashboard</h1>
          <p className="mt-1 text-sm text-white/50">{pharmacyProfile?.storeName ?? session.name}</p>
        </div>
        <Badge tone="pine" className="bg-pine-500/20 text-pine-300">
          {pharmacyProfile?.verified ? "Verified" : "Pending verification"}
        </Badge>
      </div>

      <PharmacyDashboardClient orders={formatted} />
    </PharmacyShell>
  );
}
