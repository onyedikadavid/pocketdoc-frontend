"use client";

import { useState } from "react";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pill, ShoppingCart, Truck, MapPin, CheckCircle2 } from "lucide-react";
import { mockPrescriptions, mockOrders } from "@/lib/mock-data";

const tabs = ["Prescriptions", "Cart & Checkout", "Order Tracking"] as const;

const trackingStages = [
  { key: "pending", label: "Order placed" },
  { key: "processing", label: "Pharmacy processing" },
  { key: "dispatched", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function PharmacyPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Prescriptions");
  const [placed, setPlaced] = useState(false);
  const activeRx = mockPrescriptions.find((p) => p.status === "active");
  const order = mockOrders[0];
  const currentStageIndex = trackingStages.findIndex((s) => s.key === order.status);

  return (
    <PatientShell active="E-Pharmacy">
      <h1 className="font-display text-2xl font-medium text-ink-900">E-Pharmacy</h1>
      <p className="mt-1 text-sm text-ink-700/70">Prescriptions, checkout, and delivery — in one place.</p>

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
          {mockPrescriptions.map((rx) => (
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
                <Badge tone={rx.status === "active" ? "pine" : "neutral"}>{rx.status}</Badge>
              </div>
              <ul className="mt-4 flex flex-col gap-1.5">
                {rx.medications.map((m) => (
                  <li key={m.name} className="flex justify-between text-sm">
                    <span className="text-ink-900">{m.name} — {m.dosage}</span>
                    <span className="text-ink-700/60">{m.frequency} · {m.duration}</span>
                  </li>
                ))}
              </ul>
              {rx.status === "active" && (
                <Button size="sm" className="mt-4" onClick={() => setTab("Cart & Checkout")}>
                  <ShoppingCart size={14} /> Order these
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "Cart & Checkout" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <h2 className="font-display text-lg font-medium text-ink-900">Your cart</h2>
            <ul className="mt-4 divide-y divide-pine-100">
              {(activeRx?.medications ?? []).map((m) => (
                <li key={m.name} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-ink-900">{m.name}</p>
                    <p className="text-xs text-ink-700/60">{m.dosage} · {m.duration}</p>
                  </div>
                  <span className="font-mono text-sm text-ink-900">₦2,350</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-mist-100 p-3 text-sm text-ink-700/70">
              <MapPin size={14} /> Deliver to: 14 Admiralty Way, Lekki Phase 1, Lagos
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="font-medium text-ink-900">Order summary</h3>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-ink-700/70">
                <span>Subtotal</span><span>₦4,700</span>
              </div>
              <div className="flex justify-between text-ink-700/70">
                <span>Delivery</span><span>₦800</span>
              </div>
              <div className="flex justify-between border-t border-pine-100 pt-2 font-medium text-ink-900">
                <span>Total</span><span>₦5,500</span>
              </div>
            </div>
            {!placed ? (
              <Button className="mt-4 w-full" onClick={() => { setPlaced(true); setTab("Order Tracking"); }}>
                Place order
              </Button>
            ) : (
              <p className="mt-4 flex items-center gap-1.5 text-sm text-pine-700">
                <CheckCircle2 size={14} /> Order placed
              </p>
            )}
          </Card>
        </div>
      )}

      {tab === "Order Tracking" && (
        <div className="mt-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-ink-900">Order #{order.id.toUpperCase()}</p>
                <p className="text-sm text-ink-700/60">{order.eta}</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                <Truck size={20} />
              </span>
            </div>

            <div className="mt-8 flex justify-between">
              {trackingStages.map((s, i) => (
                <div key={s.key} className="flex flex-1 flex-col items-center text-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                      i <= currentStageIndex ? "bg-pine-700 text-white" : "bg-mist-200 text-ink-700/40"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <p className={`mt-2 text-xs ${i <= currentStageIndex ? "text-ink-900" : "text-ink-700/40"}`}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-pine-100 p-4">
              <p className="text-sm font-medium text-ink-900">Items</p>
              <ul className="mt-2 space-y-1 text-sm text-ink-700/70">
                {order.items.map((it) => (
                  <li key={it.name} className="flex justify-between">
                    <span>{it.name}</span>
                    <span>₦{it.price.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      )}
    </PatientShell>
  );
}
