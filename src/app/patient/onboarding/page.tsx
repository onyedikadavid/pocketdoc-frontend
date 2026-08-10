"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ScanLine, Video, ClipboardList, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const introSteps = [
  {
    icon: ScanLine,
    title: "Scan a skin concern in seconds",
    desc: "Snap a guided photo and our AI classifier reads it against thousands of dermatological cases — with a triage level attached.",
  },
  {
    icon: Video,
    title: "Talk to a specialist on your terms",
    desc: "Escalate any scan straight into a chat or video consult with a board-certified GP, pediatrician, or dermatologist.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    age: "",
    gender: "",
    allergies: "",
    chronic: "",
    contactName: "",
    contactPhone: "",
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const totalSteps = 3;

  return (
    <div className="flex min-h-screen items-center bg-pine-900 py-16">
      <div className="mx-auto w-full max-w-xl px-6">
        <div className="mb-10 flex items-center gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-pine-300" : "bg-white/15"
              }`}
            />
          ))}
        </div>

        {step < 2 ? (
          <div className="animate-fadeUp text-center">
            {(() => {
              const s = introSteps[step];
              return (
                <>
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-pine-200">
                    <s.icon size={28} />
                  </span>
                  <h1 className="mt-6 font-display text-2xl font-medium text-white md:text-3xl">
                    {s.title}
                  </h1>
                  <p className="mx-auto mt-3 max-w-sm text-pine-100/70">{s.desc}</p>
                </>
              );
            })()}
            <div className="mt-10 flex justify-center gap-3">
              {step > 0 && (
                <Button variant="outline-light" size="md" onClick={() => setStep((s) => s - 1)}>
                  Back
                </Button>
              )}
              <Button variant="coral" size="md" onClick={() => setStep((s) => s + 1)}>
                Continue <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        ) : (
          <div className="animate-fadeUp rounded-3xl bg-white p-8 shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
              <ClipboardList size={20} />
            </span>
            <h1 className="mt-5 font-display text-2xl font-medium text-ink-900">
              Set up your medical profile
            </h1>
            <p className="mt-2 text-sm text-ink-700/70">
              This helps doctors give you safer, faster advice.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink-700">Age</label>
                <input
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2.5 text-sm outline-none focus:border-pine-400"
                  placeholder="29"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-ink-700">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2.5 text-sm outline-none focus:border-pine-400"
                >
                  <option value="">Select</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-ink-700">Known allergies</label>
                <input
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2.5 text-sm outline-none focus:border-pine-400"
                  placeholder="Penicillin, pollen..."
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-ink-700">Chronic conditions</label>
                <input
                  value={form.chronic}
                  onChange={(e) => setForm({ ...form, chronic: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2.5 text-sm outline-none focus:border-pine-400"
                  placeholder="Asthma, eczema..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-ink-700">Emergency contact</label>
                <input
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2.5 text-sm outline-none focus:border-pine-400"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-ink-700">Emergency phone</label>
                <input
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2.5 text-sm outline-none focus:border-pine-400"
                  placeholder="+234..."
                />
              </div>
            </div>

            {saveError && <p className="mt-4 text-sm font-medium text-coral-600">{saveError}</p>}

            <Button
              variant="primary"
              size="lg"
              className="mt-8 w-full"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                setSaveError("");
                try {
                  const res = await fetch("/api/patient/profile", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      age: form.age,
                      gender: form.gender,
                      allergies: form.allergies,
                      chronicConditions: form.chronic,
                      emergencyContact: form.contactName,
                      emergencyPhone: form.contactPhone,
                      onboardingDone: true,
                    }),
                  });
                  if (!res.ok) {
                    const data = await res.json();
                    setSaveError(data.error ?? "Could not save your profile.");
                    return;
                  }
                  router.push("/patient/dashboard");
                } catch {
                  setSaveError("Something went wrong. Try again.");
                } finally {
                  setSaving(false);
                }
              }}
            >
              <Check size={16} /> {saving ? "Saving..." : "Finish setup"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
