"use client";

import { useState } from "react";
import { PharmacyShell } from "@/components/layout/pharmacy-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Pill, PackageCheck, Truck, MapPin, Clock } from "lucide-react";

const queue = [
  { id: "rx_101", patient: "Chidera N.", items: 2, doctor: "Dr. Okoro", time: "4 min ago" },
  { id: "rx_102", patient: "Grace O.", items: 1, doctor: "Dr. Chukwu", time: "12 min ago" },
  { id: "rx_103", patient: "Femi A.", items: 3, doctor: "Dr. Afolabi", time: "20 min ago" },
];

const fulfillment = [
  { id: "ord_88", patient: "Ifeoma K.", status: "Packing", items: 2 },
  { id: "ord_89", patient: "Segun T.", status: "Ready", items: 1 },
];

const dispatch = [
  { id: "ord_85", patient: "Bayo A.", rider: "Emeka O.", eta: "18 min" },
  { id: "ord_86", patient: "Ngozi P.", rider: "Kelvin U.", eta: "32 min" },
];

const tabs = ["Prescription Queue", "Order Fulfillment", "Delivery Dispatch"] as const;

export default function PharmacyDashboardPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Prescription Queue");

  return (
    <PharmacyShell active="Queue">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-white">Pharmacy dashboard</h1>
          <p className="mt-1 text-sm text-white/50">Green Cross Pharmacy — Lekki Branch</p>
        </div>
        <Badge tone="pine" className="bg-pine-500/20 text-pine-300">Verified</Badge>
      </div>

      <div className="mt-6 flex gap-2 border-b border-white/10">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              tab === t ? "border-pine-400 text-white" : "border-transparent text-white/40"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Prescription Queue" && (
        <div className="mt-6 flex flex-col gap-3">
          {queue.map((q) => (
            <div key={q.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-500/20 text-pine-300">
                  <Pill size={18} />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{q.patient}</p>
                  <p className="text-xs text-white/50">{q.items} items · {q.doctor}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs text-white/40">
                  <Clock size={12} /> {q.time}
                </span>
                <Button size="sm" variant="outline-light" onClick={() => setTab("Order Fulfillment")}>
                  Accept
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "Order Fulfillment" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {fulfillment.map((f) => (
            <div key={f.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                  <PackageCheck size={18} />
                </span>
                <Badge tone={f.status === "Ready" ? "pine" : "amber"}>{f.status}</Badge>
              </div>
              <p className="mt-4 text-sm font-medium text-white">{f.patient}</p>
              <p className="text-xs text-white/50">{f.items} items · Order #{f.id}</p>
              <Button
                size="sm"
                variant="outline-light"
                className="mt-4 w-full"
                onClick={() => setTab("Delivery Dispatch")}
              >
                {f.status === "Ready" ? "Dispatch" : "Mark ready"}
              </Button>
            </div>
          ))}
        </div>
      )}

      {tab === "Delivery Dispatch" && (
        <div className="mt-6 flex flex-col gap-3">
          {dispatch.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral-500/20 text-coral-400">
                  <Truck size={18} />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{d.patient}</p>
                  <p className="text-xs text-white/50">Rider: {d.rider}</p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-xs text-white/50">
                <MapPin size={12} /> ETA {d.eta}
              </span>
            </div>
          ))}
        </div>
      )}
    </PharmacyShell>
  );
}
