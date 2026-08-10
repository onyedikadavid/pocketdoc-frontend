"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Pill, PackageCheck, Truck, MapPin, Clock } from "lucide-react";

interface OrderRow {
  id: string;
  patientName: string;
  itemCount: number;
  status: "PENDING" | "PROCESSING" | "DISPATCHED" | "DELIVERED" | "CANCELLED";
  placedAt: string;
  deliveryAddress: string;
}

const tabs = ["Prescription Queue", "Order Fulfillment", "Delivery Dispatch"] as const;

const nextStatus: Record<string, string> = {
  PENDING: "PROCESSING",
  PROCESSING: "DISPATCHED",
  DISPATCHED: "DELIVERED",
};
const actionLabel: Record<string, string> = {
  PENDING: "Accept",
  PROCESSING: "Dispatch",
  DISPATCHED: "Mark delivered",
};

export function PharmacyDashboardClient({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Prescription Queue");
  const [updating, setUpdating] = useState<string | null>(null);

  const pending = orders.filter((o) => o.status === "PENDING");
  const processing = orders.filter((o) => o.status === "PROCESSING");
  const dispatched = orders.filter((o) => o.status === "DISPATCHED");

  async function advance(orderId: string, current: string) {
    const status = nextStatus[current];
    if (!status) return;
    setUpdating(orderId);
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setUpdating(null);
    }
  }

  const listForTab =
    tab === "Prescription Queue" ? pending : tab === "Order Fulfillment" ? processing : dispatched;

  const iconForTab = tab === "Prescription Queue" ? Pill : tab === "Order Fulfillment" ? PackageCheck : Truck;
  const Icon = iconForTab;

  return (
    <>
      <div className="mt-6 flex gap-2 border-b border-white/10">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              tab === t ? "border-pine-400 text-white" : "border-transparent text-white/40"
            }`}
          >
            {t} {t === "Prescription Queue" && pending.length > 0 && `(${pending.length})`}
            {t === "Order Fulfillment" && processing.length > 0 && `(${processing.length})`}
            {t === "Delivery Dispatch" && dispatched.length > 0 && `(${dispatched.length})`}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {listForTab.length === 0 && (
          <p className="text-sm text-white/40">Nothing here right now.</p>
        )}
        {listForTab.map((o) => (
          <div key={o.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-500/20 text-pine-300">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-sm font-medium text-white">{o.patientName}</p>
                <p className="text-xs text-white/50">
                  {o.itemCount} item{o.itemCount === 1 ? "" : "s"} · Order #{o.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-white/40">
                  <MapPin size={11} /> {o.deliveryAddress}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs text-white/40">
                <Clock size={12} /> {o.placedAt}
              </span>
              <Button
                size="sm"
                variant="outline-light"
                disabled={updating === o.id}
                onClick={() => advance(o.id, o.status)}
              >
                {updating === o.id ? "Updating..." : actionLabel[o.status]}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
