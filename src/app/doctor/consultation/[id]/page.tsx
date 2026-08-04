"use client";

import { useState } from "react";
import { use } from "react";
import { DoctorShell } from "@/components/layout/doctor-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import {
  Video,
  Mic,
  MicOff,
  PhoneOff,
  Plus,
  Trash2,
  FlaskConical,
  FileCheck,
} from "lucide-react";

interface Med {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export default function DoctorConsultationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [muted, setMuted] = useState(false);
  const [meds, setMeds] = useState<Med[]>([{ name: "", dosage: "", frequency: "", duration: "" }]);
  const [labTests, setLabTests] = useState<string[]>([]);
  const [labInput, setLabInput] = useState("");
  const [issued, setIssued] = useState(false);

  function updateMed(i: number, field: keyof Med, value: string) {
    setMeds((m) => m.map((med, idx) => (idx === i ? { ...med, [field]: value } : med)));
  }

  return (
    <DoctorShell active="Consultation">
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-white/10 bg-black relative overflow-hidden min-h-[360px] flex items-center justify-center">
            <img
              src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&q=80"
              alt="Patient on video call"
              className="h-full w-full object-cover opacity-90 absolute inset-0"
            />
            <div className="absolute bottom-4 right-4 h-24 w-16 rounded-lg border-2 border-white/20 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200&q=80"
                className="h-full w-full object-cover"
                alt="You"
              />
            </div>
            <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
              <button
                onClick={() => setMuted((v) => !v)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25"
              >
                {muted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-500 text-white hover:bg-coral-600">
                <PhoneOff size={18} />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-2">
              <FileCheck size={16} className="text-pine-300" />
              <h2 className="font-display text-lg font-medium text-white">Prescription builder</h2>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {meds.map((med, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2">
                  <input
                    placeholder="Medication"
                    value={med.name}
                    onChange={(e) => updateMed(i, "name", e.target.value)}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-pine-400"
                  />
                  <input
                    placeholder="Dosage"
                    value={med.dosage}
                    onChange={(e) => updateMed(i, "dosage", e.target.value)}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-pine-400"
                  />
                  <input
                    placeholder="Frequency"
                    value={med.frequency}
                    onChange={(e) => updateMed(i, "frequency", e.target.value)}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-pine-400"
                  />
                  <input
                    placeholder="Duration"
                    value={med.duration}
                    onChange={(e) => updateMed(i, "duration", e.target.value)}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-pine-400"
                  />
                  <button
                    onClick={() => setMeds((m) => m.filter((_, idx) => idx !== i))}
                    className="flex items-center justify-center rounded-lg border border-white/15 px-2 text-white/50 hover:text-coral-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => setMeds((m) => [...m, { name: "", dosage: "", frequency: "", duration: "" }])}
                className="flex items-center gap-1.5 self-start text-sm font-medium text-pine-300"
              >
                <Plus size={14} /> Add medication
              </button>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex items-center gap-2">
                <FlaskConical size={16} className="text-indigo-300" />
                <h3 className="font-medium text-white">Lab test orders</h3>
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={labInput}
                  onChange={(e) => setLabInput(e.target.value)}
                  placeholder="e.g. Full blood count"
                  className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-indigo-400"
                />
                <Button
                  size="sm"
                  variant="outline-light"
                  onClick={() => {
                    if (labInput.trim()) {
                      setLabTests((l) => [...l, labInput.trim()]);
                      setLabInput("");
                    }
                  }}
                >
                  Add
                </Button>
              </div>
              {labTests.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {labTests.map((t, i) => (
                    <li key={i}>
                      <Badge tone="indigo">{t}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!issued ? (
              <Button className="mt-6 w-full" onClick={() => setIssued(true)}>
                Issue prescription & lab orders
              </Button>
            ) : (
              <p className="mt-6 text-center text-sm font-medium text-pine-300">
                ✓ Sent to patient and routed to their nearest pharmacy
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 h-fit">
          <h3 className="font-display text-base font-medium text-white">Patient overview</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-white/50">Name</dt>
              <dd className="text-white">Bayo Adeyemi</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Age / Gender</dt>
              <dd className="text-white">31 / Male</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Allergies</dt>
              <dd className="text-white">None reported</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Chronic conditions</dt>
              <dd className="text-white">None</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">AI scan triage</dt>
              <dd><Badge tone="amber">Moderate</Badge></dd>
            </div>
          </dl>
          <div className="mt-5 rounded-xl bg-white/5 p-3">
            <p className="text-xs font-medium text-white/70">AI top prediction</p>
            <p className="mt-1 text-sm text-white">Contact Dermatitis — 71% confidence</p>
          </div>
        </div>
      </div>
    </DoctorShell>
  );
}
