"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send, Bot, Sparkles, Stethoscope, Loader2, ClipboardCheck } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ScanContext {
  top_prediction: { class_name: string; confidence: number };
  triage_level: string;
  explanation: { insights: { meaning: string } };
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

function ChatbotInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scanId = searchParams.get("scanId");

  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [scanContext, setScanContext] = useState<ScanContext | null>(null);
  const [scanLabel, setScanLabel] = useState<string>("");
  const [error, setError] = useState("");
  const [intakeSummary, setIntakeSummary] = useState<IntakeSummary | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const kickedOff = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, intakeSummary]);

  // Load scan context if arriving from a scan result, then auto-start the conversation.
  useEffect(() => {
    async function loadScan() {
      if (!scanId) return;
      try {
        const res = await fetch(`/api/scans/${scanId}`);
        if (!res.ok) return;
        const scan = await res.json();
        const predictions = scan.predictions as { class_name?: string; label?: string; confidence: number }[];
        const top = predictions?.[0];
        const label = top?.class_name ?? top?.label ?? "your scan result";
        setScanLabel(label);
        setScanContext({
          top_prediction: { class_name: label, confidence: top?.confidence ?? 0 },
          triage_level: scan.triageLevel,
          explanation: { insights: { meaning: scan.insights?.meaning ?? "" } },
        });
      } catch {
        // Non-fatal — chat still works without scan context.
      }
    }
    loadScan();
  }, [scanId]);

  useEffect(() => {
    if (scanId && scanLabel && !kickedOff.current) {
      kickedOff.current = true;
      send(`I just completed a skin scan that flagged ${scanLabel}. Can you help me understand what this means and what I should do next?`);
    }
  }, [scanId, scanLabel]);

  async function send(text: string) {
    if (!text.trim() || streaming) return;
    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setDraft("");
    setStreaming(true);
    setError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          scan_context: scanContext,
        }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Couldn't reach the assistant.");
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const line = frame.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload);

            if (parsed.type === "intake_summary" && parsed.summary) {
              setIntakeSummary(parsed.summary);
              sessionStorage.setItem("pocketdoc_intake_summary", JSON.stringify(parsed.summary));
            } else if (parsed.type === "token" && parsed.content) {
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = {
                  role: "assistant",
                  content: copy[copy.length - 1].content + parsed.content,
                };
                return copy;
              });
            }
          } catch {
            // Skip malformed frames
          }
        }
      }
    } catch {
      setError("Connection to the assistant was interrupted.");
    } finally {
      setStreaming(false);
    }
  }

  function connectToDoctor() {
    // Structured summary (if the agent generated one) is already cached in
    // sessionStorage as "pocketdoc_intake_summary" the moment it arrives —
    // the booking panel reads it directly. Fall back to the raw transcript
    // if the agent never got that far so the doctor still has SOME context.
    if (!intakeSummary) {
      const transcript = messages.map((m) => `${m.role === "user" ? "Patient" : "AI"}: ${m.content}`).join("\n");
      const capped = transcript.length > 1200 ? transcript.slice(0, 1200) + "…" : transcript;
      if (capped) sessionStorage.setItem("pocketdoc_precare_summary", capped);
    }
    router.push(scanId ? `/patient/doctors?scanId=${scanId}` : "/patient/doctors");
  }

  return (
    <PatientShell active="Find Doctors">
      <div className="mx-auto flex h-[calc(100vh-140px)] max-w-2xl flex-col">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-medium text-ink-900">AI pre-consultation</h1>
            <p className="mt-1 text-sm text-ink-700/70">
              Tell the assistant what's going on — it'll help prep for your doctor visit.
            </p>
          </div>
          {scanLabel && <Badge tone="pine">Re: {scanLabel}</Badge>}
        </div>

        <Card className="mt-4 flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                  <Bot size={16} />
                </span>
                <div className="max-w-[80%] rounded-2xl bg-mist-200 px-4 py-2.5 text-sm text-ink-900">
                  Hi, I'm the PocketDoc AI assistant. Tell me what's going on — how long it's
                  been happening, whether it itches or hurts, anything that seems to trigger it —
                  and I'll help get you ready for a doctor.
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex items-start gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "assistant" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                    <Bot size={16} />
                  </span>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === "user" ? "bg-pine-700 text-white" : "bg-mist-200 text-ink-900"
                  }`}
                >
                  {m.content || (streaming && i === messages.length - 1 ? (
                    <Loader2 size={14} className="animate-spin text-ink-700/40" />
                  ) : "")}
                </div>
              </div>
            ))}

            {intakeSummary && (
              <div className="rounded-2xl border border-pine-200 bg-pine-50 p-4">
                <div className="flex items-center gap-2">
                  <ClipboardCheck size={15} className="text-pine-700" />
                  <p className="font-medium text-pine-900">Intake summary ready</p>
                  <Badge tone={severityTone[intakeSummary.severity_scale]} className="ml-auto">
                    {intakeSummary.severity_scale}
                  </Badge>
                </div>
                <dl className="mt-3 space-y-1.5 text-xs text-pine-900/80">
                  <div><dt className="inline font-medium">Chief complaint: </dt><dd className="inline">{intakeSummary.chief_complaint}</dd></div>
                  <div><dt className="inline font-medium">Duration: </dt><dd className="inline">{intakeSummary.symptom_duration}</dd></div>
                  <div><dt className="inline font-medium">Suspected category: </dt><dd className="inline">{intakeSummary.suspected_category}</dd></div>
                  <div><dt className="inline font-medium">Notes: </dt><dd className="inline">{intakeSummary.summary_notes}</dd></div>
                </dl>
                <p className="mt-3 text-xs text-pine-900/60">
                  This will be attached to your booking so the doctor sees it before your visit.
                </p>
              </div>
            )}

            {error && <p className="text-center text-sm font-medium text-coral-600">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-pine-100 p-3">
            <div className="flex items-center gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(draft)}
                placeholder="Describe your symptoms..."
                disabled={streaming}
                className="flex-1 rounded-full border border-pine-100 px-4 py-2.5 text-sm outline-none focus:border-pine-400 disabled:opacity-60"
              />
              <button
                onClick={() => send(draft)}
                disabled={streaming || !draft.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-700 text-white disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
            <Button
              variant="coral"
              size="sm"
              className="mt-3 w-full"
              disabled={messages.length === 0}
              onClick={connectToDoctor}
            >
              <Stethoscope size={14} /> Connect to a doctor
            </Button>
          </div>
        </Card>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-700/50">
          <Sparkles size={12} /> This assistant gives general guidance, not a diagnosis.
        </p>
      </div>
    </PatientShell>
  );
}

export default function ChatbotPage() {
  return (
    <Suspense fallback={null}>
      <ChatbotInner />
    </Suspense>
  );
}
