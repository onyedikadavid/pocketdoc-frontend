"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pill, ShoppingCart, Truck, MapPin, CheckCircle2 } from "lucide-react";

interface Med {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}
interface Prescription {
  id: string;
  doctorName: string;
  issuedAt: string;
  status: "ACTIVE" | "FULFILLED" | "EXPIRED";
  medications: Med[];
  hasOrder: boolean;
}
interface OrderItem {
  name: string;
  qty: number;
  price: number;
}
interface OrderT {
  id: string;
  items: OrderItem[];
  total: number;
  status: "PENDING" | "PROCESSING" | "DISPATCHED" | "DELIVERED" | "CANCELLED";
  placedAt: string;
  deliveryAddress: string;
}

const tabs = ["Prescriptions", "Cart & Checkout", "Order Tracking"] as const;
const trackingStages = [
  { key: "PENDING", label: "Order placed" },
  { key: "PROCESSING", label: "Pharmacy processing" },
  { key: "DISPATCHED", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

export function PharmacyClient({
  prescriptions,
  orders,
}: {
  prescriptions: Prescription[];
  orders: OrderT[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Prescriptions");
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(
    prescriptions.find((p) => p.status === "ACTIVE" && !p.hasOrder) ?? null
  );
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const orderable = prescriptions.filter((p) => p.status === "ACTIVE" && !p.hasOrder);

  async function placeOrder() {
    if (!selectedRx || !address.trim()) {
      setError("Add a delivery address first.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prescriptionId: selectedRx.id, deliveryAddress: address }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not place order.");
        return;
      }
      router.refresh();
      setTab("Order Tracking");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const items = selectedRx?.medications.map((m) => ({ name: `${m.name} ${m.dosage}`, price: 2500 })) ?? [];
  const subtotal = items.length * 2500;
  const total = subtotal + (items.length ? 800 : 0);

  return (
    <>
      <div className="mt-6 flex gap-2 border-b border-pine-100">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              tab === t ? "border-pine-700 text-pine-700" : "border-transparent text-ink-700/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Prescriptions" && (
        <div className="mt-6 flex flex-col gap-4">
          {prescriptions.length === 0 && (
            <p className="text-sm text-ink-700/60">
              No prescriptions yet — these appear here after a doctor issues one during a consultation.
            </p>
          )}
          {prescriptions.map((rx) => (
            <Card key={rx.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
                    <Pill size={18} />
                  </span>
                  <div>
                    <p className="font-medium text-ink-900">{rx.doctorName}</p>
                    <p className="text-xs text-ink-700/60">Issued {rx.issuedAt}</p>
                  </div>
                </div>
                <Badge tone={rx.status === "ACTIVE" ? "pine" : "neutral"}>{rx.status.toLowerCase()}</Badge>
              </div>
              <ul className="mt-4 flex flex-col gap-1.5">
                {rx.medications.map((m, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span className="text-ink-900">{m.name} — {m.dosage}</span>
                    <span className="text-ink-700/60">{m.frequency} · {m.duration}</span>
                  </li>
                ))}
              </ul>
              {rx.status === "ACTIVE" && !rx.hasOrder && (
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSelectedRx(rx);
                    setTab("Cart & Checkout");
                  }}
                >
                  <ShoppingCart size={14} /> Order these
                </Button>
              )}
              {rx.hasOrder && (
                <p className="mt-3 text-xs text-ink-700/50">Already ordered — check Order Tracking.</p>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "Cart & Checkout" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <h2 className="font-display text-lg font-medium text-ink-900">Your cart</h2>
            {!selectedRx ? (
              <p className="mt-4 text-sm text-ink-700/60">
                Pick an active prescription from the Prescriptions tab to order it.
              </p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-pine-100">
                  {items.map((it) => (
                    <li key={it.name} className="flex items-center justify-between py-3">
                      <p className="text-sm font-medium text-ink-900">{it.name}</p>
                      <span className="font-mono text-sm text-ink-900">₦{it.price.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-mist-100 p-3">
                  <MapPin size={14} className="shrink-0 text-ink-700/60" />
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter delivery address"
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-ink-700/40"
                  />
                </div>
              </>
            )}
          </Card>
          <Card className="p-5">
            <h3 className="font-medium text-ink-900">Order summary</h3>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-ink-700/70">
                <span>Subtotal</span><span>₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-ink-700/70">
                <span>Delivery</span><span>₦{items.length ? "800" : "0"}</span>
              </div>
              <div className="flex justify-between border-t border-pine-100 pt-2 font-medium text-ink-900">
                <span>Total</span><span>₦{total.toLocaleString()}</span>
              </div>
            </div>
            {error && <p className="mt-3 text-sm font-medium text-coral-600">{error}</p>}
            <Button className="mt-4 w-full" disabled={!selectedRx || loading} onClick={placeOrder}>
              {loading ? "Placing order..." : "Place order"}
            </Button>
          </Card>
        </div>
      )}

      {tab === "Order Tracking" && (
        <div className="mt-6 flex flex-col gap-4">
          {orders.length === 0 && <p className="text-sm text-ink-700/60">No orders yet.</p>}
          {orders.map((order) => {
            const currentStageIndex = trackingStages.findIndex((s) => s.key === order.status);
            return (
              <Card key={order.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink-900">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-sm text-ink-700/60">{order.deliveryAddress}</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                    <Truck size={20} />
                  </span>
                </div>

                {order.status === "CANCELLED" ? (
                  <Badge tone="coral" className="mt-4">Cancelled</Badge>
                ) : (
                  <div className="mt-8 flex justify-between">
                    {trackingStages.map((s, i) => (
                      <div key={s.key} className="flex flex-1 flex-col items-center text-center">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                            i <= currentStageIndex ? "bg-pine-700 text-white" : "bg-mist-200 text-ink-700/40"
                          }`}
                        >
                          {i <= currentStageIndex ? <CheckCircle2 size={14} /> : i + 1}
                        </div>
                        <p className={`mt-2 text-xs ${i <= currentStageIndex ? "text-ink-900" : "text-ink-700/40"}`}>
                          {s.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-8 rounded-xl border border-pine-100 p-4">
                  <p className="text-sm font-medium text-ink-900">Items</p>
                  <ul className="mt-2 space-y-1 text-sm text-ink-700/70">
                    {order.items.map((it, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{it.name}</span>
                        <span>₦{it.price.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex justify-between border-t border-pine-100 pt-2 text-sm font-medium text-ink-900">
                    <span>Total</span><span>₦{order.total.toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
