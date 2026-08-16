"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Mic, MicOff, PhoneOff, Plus, Trash2, FlaskConical, FileCheck, ClipboardList, ScanLine, Sparkles, Image as ImageIcon } from "lucide-react";

interface Med {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface IntakeSummary {
  chief_complaint: string;
  symptom_duration: string;
  severity_scale: "LOW" | "MODERATE" | "HIGH" | "EMERGENCY";
  suspected_category: string;
  summary_notes: string;
}

const severityTone: Record<IntakeSummary["severity_scale"], "pine" | "amber" | "coral"> = {
  LOW: "pine",
  MODERATE: "amber",
  HIGH: "coral",
  EMERGENCY: "coral",
};

export function DoctorConsultationClient({
  appointmentId,
  patientId,
  patientName,
  patientAge,
  patientGender,
  patientAllergies,
  patientConditions,
  scanSummary,
  scanImageUrl,
  heatmapImage,
  insightsMeaning,
  reason,
  intakeSummary,
}: {
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientAge: number | null;
  patientGender: string | null;
  patientAllergies: string[];
  patientConditions: string[];
  scanSummary: string | null;
  scanImageUrl?: string | null;
  heatmapImage?: string | null;
  insightsMeaning?: string | null;
  reason?: string | null;
  intakeSummary?: IntakeSummary | null;
}) {
  const router = useRouter();
  const [muted, setMuted] = useState(false);
  const [meds, setMeds] = useState<Med[]>([{ name: "", dosage: "", frequency: "", duration: "" }]);
  const [labTests, setLabTests] = useState<string[]>([]);
  const [labInput, setLabInput] = useState("");
  const [issued, setIssued] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showHeatmap, setShowHeatmap] = useState(false);

  function updateMed(i: number, field: keyof Med, value: string) {
    setMeds((m) => m.map((med, idx) => (idx === i ? { ...med, [field]: value } : med)));
  }

  async function issuePrescription() {
    const validMeds = meds.filter((m) => m.name.trim());
    if (validMeds.length === 0) {
      setError("Add at least one medication.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId, appointmentId, medications: validMeds, labTests }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not issue prescription.");
        return;
      }
      setIssued(true);
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-white/10 bg-black relative overflow-hidden min-h-[360px] flex items-center justify-center">
          <img
            src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&q=80"
            alt="Patient on video call"
            className="h-full w-full object-cover opacity-90 absolute inset-0"
          />
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
            <button
              onClick={() => setMuted((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25"
            >
              {muted ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <button
              onClick={() => router.push("/doctor/dashboard")}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-500 text-white hover:bg-coral-600"
            >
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

          {error && <p className="mt-4 text-sm font-medium text-coral-400">{error}</p>}

          {!issued ? (
            <Button className="mt-6 w-full" disabled={saving} onClick={issuePrescription}>
              {saving ? "Issuing..." : "Issue prescription & lab orders"}
            </Button>
          ) : (
            <p className="mt-6 text-center text-sm font-medium text-pine-300">
              ✓ Sent to patient and marked as ready for pharmacy pickup
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 h-fit">
        <h3 className="font-display text-base font-medium text-white">Patient overview</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-white/50">Name</dt>
            <dd className="text-white">{patientName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/50">Age / Gender</dt>
            <dd className="text-white">{patientAge ?? "—"} / {patientGender ?? "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/50">Allergies</dt>
            <dd className="text-white">{patientAllergies.length ? patientAllergies.join(", ") : "None reported"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/50">Chronic conditions</dt>
            <dd className="text-white">{patientConditions.length ? patientConditions.join(", ") : "None"}</dd>
          </div>
        </dl>

        {intakeSummary && (
          <div className="mt-5 rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3">
            <div className="flex items-center gap-2">
              <ClipboardList size={14} className="text-indigo-300" />
              <p className="text-xs font-medium text-indigo-200">AI Pre-Consult Intake</p>
              <Badge tone={severityTone[intakeSummary.severity_scale]} className="ml-auto">
                {intakeSummary.severity_scale}
              </Badge>
            </div>
            <dl className="mt-2 space-y-1 text-xs text-white/80">
              <div><dt className="inline font-medium text-white">Complaint: </dt><dd className="inline">{intakeSummary.chief_complaint}</dd></div>
              <div><dt className="inline font-medium text-white">Duration: </dt><dd className="inline">{intakeSummary.symptom_duration}</dd></div>
              <div><dt className="inline font-medium text-white">Category: </dt><dd className="inline">{intakeSummary.suspected_category}</dd></div>
              <div><dt className="inline font-medium text-white">Notes: </dt><dd className="inline">{intakeSummary.summary_notes}</dd></div>
            </dl>
          </div>
        )}

        {!intakeSummary && reason && (
          <div className="mt-5 rounded-xl bg-white/5 p-3">
            <p className="text-xs font-medium text-white/70">Booking note</p>
            <p className="mt-1 whitespace-pre-line text-sm text-white">{reason}</p>
          </div>
        )}

        {scanSummary && (
          <div className="mt-5 rounded-xl bg-white/5 p-3">
            <div className="flex items-center gap-2">
              <ScanLine size={14} className="text-pine-300" />
              <p className="text-xs font-medium text-white/70">AI skin scan</p>
            </div>
            <p className="mt-1 text-sm text-white">{scanSummary}</p>

            {(scanImageUrl || heatmapImage) && (
              <>
                <div className="mt-3 overflow-hidden rounded-lg">
                  <img
                    src={showHeatmap && heatmapImage ? heatmapImage : scanImageUrl ?? heatmapImage ?? ""}
                    alt="Patient skin scan"
                    className="h-40 w-full object-cover"
                  />
                </div>
                {heatmapImage && (
                  <button
                    onClick={() => setShowHeatmap((v) => !v)}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-pine-300 hover:bg-white/10"
                  >
                    {showHeatmap ? <ImageIcon size={12} /> : <Sparkles size={12} />}
                    {showHeatmap ? "Show original" : "Show AI focus area"}
                  </button>
                )}
              </>
            )}
            {insightsMeaning && (
              <p className="mt-3 text-xs leading-relaxed text-white/60">{insightsMeaning}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
