"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { use } from "react";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, MessageSquare, Video, Clock, CreditCard, Languages } from "lucide-react";
import { mockDoctors } from "@/lib/mock-data";

const slots = ["10:00 AM", "11:30 AM", "2:10 PM", "3:40 PM", "5:20 PM"];

export default function DoctorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const doctor = mockDoctors.find((d) => d.id === id);
  const [type, setType] = useState<"chat" | "video">("video");
  const [slot, setSlot] = useState(slots[0]);
  const [booked, setBooked] = useState(false);

  if (!doctor) return notFound();

  return (
    <PatientShell active="Find Doctors">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex gap-5">
            <img src={doctor.avatarUrl} alt={doctor.name} className="h-24 w-24 rounded-2xl object-cover" />
            <div>
              <h1 className="font-display text-xl font-medium text-ink-900">{doctor.name}</h1>
              <p className="text-sm text-ink-700/60">{doctor.specialty}</p>
              <div className="mt-2 flex items-center gap-3 text-xs text-ink-700/60">
                <span className="flex items-center gap-1 text-amber-500">
                  <Star size={12} fill="currentColor" /> {doctor.rating} ({doctor.reviewCount} reviews)
                </span>
                <span>{doctor.yearsExp} years experience</span>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-ink-700/60">
                <Languages size={12} /> {doctor.languages.join(", ")}
              </div>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-ink-700/80">{doctor.bio}</p>
        </Card>

        <Card className="p-6">
          {!booked ? (
            <>
              <h2 className="font-display text-lg font-medium text-ink-900">Book a consultation</h2>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setType("chat")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-medium ${
                    type === "chat" ? "border-pine-700 bg-pine-50 text-pine-700" : "border-pine-100 text-ink-700/60"
                  }`}
                >
                  <MessageSquare size={14} /> Chat
                </button>
                <button
                  onClick={() => setType("video")}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-medium ${
                    type === "video" ? "border-pine-700 bg-pine-50 text-pine-700" : "border-pine-100 text-ink-700/60"
                  }`}
                >
                  <Video size={14} /> Video
                </button>
              </div>

              <p className="mt-5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-700/50">
                <Clock size={12} /> Today's slots
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSlot(s)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      slot === s ? "border-pine-700 bg-pine-700 text-white" : "border-pine-100 text-ink-700/70"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-mist-100 p-4">
                <span className="flex items-center gap-2 text-sm text-ink-700/70">
                  <CreditCard size={14} /> Consult fee
                </span>
                <span className="font-mono text-sm font-semibold text-ink-900">
                  ₦{doctor.consultFee.toLocaleString()}
                </span>
              </div>

              <Button size="lg" className="mt-5 w-full" onClick={() => setBooked(true)}>
                Confirm & pay ₦{doctor.consultFee.toLocaleString()}
              </Button>
            </>
          ) : (
            <div className="flex flex-col items-center py-6 text-center">
              <Badge tone="pine" className="mb-4">Booking confirmed</Badge>
              <p className="font-medium text-ink-900">
                {type === "video" ? "Video" : "Chat"} consult with {doctor.name}
              </p>
              <p className="mt-1 text-sm text-ink-700/60">{slot} today</p>
              <Button className="mt-6 w-full" onClick={() => router.push("/patient/consultation/apt_1")}>
                Go to consultation
              </Button>
            </div>
          )}
        </Card>
      </div>
    </PatientShell>
  );
}
