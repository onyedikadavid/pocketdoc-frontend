"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Video, Clock, CreditCard, ClipboardList } from "lucide-react";

const slots = ["10:00 AM", "11:30 AM", "2:10 PM", "3:40 PM", "5:20 PM"];

interface IntakeSummary {
  chief_complaint: string;
  symptom_duration: string;
  severity_scale: "LOW" | "MODERATE" | "HIGH" | "EMERGENCY";
  suspected_category: string;
  summary_notes: string;
}

export function BookingPanel({
  doctorId,
  fee,
  isLoggedInPatient,
  scanId,
}: {
  doctorId: string;
  fee: number;
  isLoggedInPatient: boolean;
  scanId?: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<"chat" | "video">("video");
  const [slot, setSlot] = useState(slots[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [intakeSummary, setIntakeSummary] = useState<IntakeSummary | null>(null);
  const [precareTranscript, setPrecareTranscript] = useState<string | null>(null);

  // Pull anything the pre-consultation chatbot left behind (see
  // src/app/patient/chatbot/page.tsx) — a structured intake summary if the
  // agent generated one, otherwise a plain transcript fallback.
  useEffect(() => {
    const rawSummary = sessionStorage.getItem("pocketdoc_intake_summary");
    if (rawSummary) {
      try {
        setIntakeSummary(JSON.parse(rawSummary));
      } catch {
        // ignore malformed cache
      }
    }
    const transcript = sessionStorage.getItem("pocketdoc_precare_summary");
    if (transcript) setPrecareTranscript(transcript);
  }, []);

  function buildReason(): string {
    if (intakeSummary) {
      return `AI Pre-Consult Intake — ${intakeSummary.chief_complaint} (${intakeSummary.severity_scale}, ${intakeSummary.symptom_duration}). ${intakeSummary.summary_notes}`;
    }
    if (precareTranscript) {
      return `AI Pre-Consult Summary:\n${precareTranscript}`;
    }
    return `${type === "video" ? "Video" : "Chat"} consult booked for ${slot}`;
  }

  async function confirmBooking() {
    if (!isLoggedInPatient) {
      router.push("/auth/login");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          type,
          scheduledAt: new Date().toISOString(),
          fee,
          reason: buildReason(),
          scanId: scanId || undefined,
          intakeSummary: intakeSummary || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not book this appointment.");
        return;
      }
      setAppointmentId(data.id);
      // Clear so a later, unrelated booking doesn't inherit this context.
      sessionStorage.removeItem("pocketdoc_intake_summary");
      sessionStorage.removeItem("pocketdoc_precare_summary");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-6 h-fit">
      {!appointmentId ? (
        <>
          <h2 className="font-display text-lg font-medium text-ink-900">Book a consultation</h2>

          {(intakeSummary || precareTranscript || scanId) && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-pine-200 bg-pine-50 p-3">
              <ClipboardList size={14} className="mt-0.5 shrink-0 text-pine-700" />
              <p className="text-xs text-pine-800">
                {intakeSummary
                  ? `AI intake attached: ${intakeSummary.chief_complaint}`
                  : scanId
                  ? "Your scan results will be attached to this booking."
                  : "Your AI chat summary will be attached to this booking."}
              </p>
            </div>
          )}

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
            <Clock size={12} /> Today&apos;s slots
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
            <span className="font-mono text-sm font-semibold text-ink-900">₦{fee.toLocaleString()}</span>
          </div>

          {error && <p className="mt-3 text-sm font-medium text-coral-600">{error}</p>}
          {!isLoggedInPatient && (
            <p className="mt-3 text-sm text-ink-700/60">Log in as a patient to book this doctor.</p>
          )}

          <Button size="lg" className="mt-5 w-full" disabled={loading} onClick={confirmBooking}>
            {loading ? "Booking..." : `Confirm & pay ₦${fee.toLocaleString()}`}
          </Button>
          <p className="mt-2 text-center text-xs text-ink-700/40">
            No payment processor connected yet — this creates a real booking but doesn&apos;t charge a card.
          </p>
        </>
      ) : (
        <div className="flex flex-col items-center py-6 text-center">
          <Badge tone="pine" className="mb-4">Booking confirmed</Badge>
          <p className="font-medium text-ink-900">{type === "video" ? "Video" : "Chat"} consult booked</p>
          <p className="mt-1 text-sm text-ink-700/60">{slot} today</p>
          <Button className="mt-6 w-full" onClick={() => router.push(`/patient/consultation/${appointmentId}`)}>
            Go to consultation
          </Button>
        </div>
      )}
    </Card>
  );
}
