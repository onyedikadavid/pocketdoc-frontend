"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PatientShell } from "@/components/layout/patient-shell";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScanResultCard, type ScanDisplayData } from "@/components/patient/scan-result-card";
import { MarkdownLite } from "@/components/patient/markdown-lite";
import {
  Send,
  Bot,
  Sparkles,
  Stethoscope,
  Loader2,
  ClipboardCheck,
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  WifiOff,
} from "lucide-react";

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

// Distinct, human-readable copy per failure mode, rather than dumping the
// raw error string on the person. `hint` stays short enough to sit next to
// the Retry button; anything more specific from the server is kept in
// `detail` for people who want it.
interface ChatError {
  hint: string;
  detail?: string;
  icon: typeof AlertCircle;
}

const severityTone: Record<IntakeSummary["severity_scale"], "pine" | "amber" | "coral"> = {
  LOW: "pine",
  MODERATE: "amber",
  HIGH: "coral",
  EMERGENCY: "coral",
};

function classifyError(status: number | null, rawDetail?: string): ChatError {
  if (status === 401) {
    return { hint: "Your session expired — log in again to keep chatting.", icon: AlertCircle };
  }
  if (status === 501) {
    return {
      hint: "The AI assistant isn't configured yet on this deployment.",
      detail: rawDetail,
      icon: AlertCircle,
    };
  }
  if (status === 502 || status === 504) {
    return {
      hint: "The assistant is having trouble responding right now.",
      detail: rawDetail,
      icon: AlertCircle,
    };
  }
  if (status === null) {
    return { hint: "Connection was interrupted. Check your internet and try again.", icon: WifiOff };
  }
  return { hint: rawDetail || "Something went wrong. Please try again.", icon: AlertCircle };
}

function ChatbotInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scanId = searchParams.get("scanId");

  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [scanContext, setScanContext] = useState<ScanContext | null>(null);
  const [scanData, setScanData] = useState<ScanDisplayData | null>(null);
  const [scanLabel, setScanLabel] = useState<string>("");
  const [chatError, setChatError] = useState<ChatError | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const [intakeSummary, setIntakeSummary] = useState<IntakeSummary | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const kickedOff = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, intakeSummary, chatError, scanData]);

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
        setScanData({
          imageUrl: scan.imageUrl,
          heatmapImage: scan.heatmapImage ?? null,
          predictions: predictions.map((p) => ({
            class_name: p.class_name ?? p.label ?? "Unknown",
            confidence: p.confidence,
          })),
          triageLevel: scan.triageLevel,
          insights: scan.insights ?? null,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanId, scanLabel]);

  async function send(text: string) {
    if (!text.trim() || streaming) return;

    setChatError(null);
    setLastFailedText(null);

    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setDraft("");
    setStreaming(true);

    let receivedAnyToken = false;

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
        setMessages(nextMessages); // drop the empty placeholder bubble
        setChatError(classifyError(res.status, data.error));
        setLastFailedText(text);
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
              receivedAnyToken = true;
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
            // Skip malformed frames rather than aborting the whole stream.
          }
        }
      }

      // Stream ended without a single token and without the server
      // reporting an HTTP error — treat as a silent failure so the person
      // isn't left staring at an empty bubble with no explanation.
      if (!receivedAnyToken) {
        setMessages(nextMessages);
        setChatError({ hint: "The assistant didn't respond. Please try again.", icon: AlertCircle });
        setLastFailedText(text);
      }
    } catch {
      setMessages(nextMessages); // drop the empty placeholder bubble
      setChatError(classifyError(null));
      setLastFailedText(text);
    } finally {
      setStreaming(false);
    }
  }

  function retry() {
    if (lastFailedText) send(lastFailedText);
  }

  async function copyMessage(index: number, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex((i) => (i === index ? null : i)), 1500);
    } catch {
      // Clipboard API can fail on non-HTTPS/local contexts — fail silently,
      // it's a nice-to-have, not core functionality.
    }
  }

  function connectToDoctor() {
    if (!intakeSummary) {
      const transcript = messages.map((m) => `${m.role === "user" ? "Patient" : "AI"}: ${m.content}`).join("\n");
      const capped = transcript.length > 1200 ? transcript.slice(0, 1200) + "…" : transcript;
      if (capped) sessionStorage.setItem("pocketdoc_precare_summary", capped);
    }
    router.push(scanId ? `/patient/doctors?scanId=${scanId}` : "/patient/doctors");
  }

  const hasContent = messages.length > 0;

  return (
    <PatientShell active="Find Doctors">
      {/* Full-page chat: fills the remaining viewport below the app header,
          no bordered card — matches a plain, full-height chat surface. */}
      <div className="flex h-[calc(100vh-64px)] flex-col">
        <div className="flex items-center justify-between border-b border-pine-100 px-1 pb-4">
          <div>
            <h1 className="font-display text-xl font-medium text-ink-900">AI pre-consultation</h1>
            <p className="mt-0.5 text-xs text-ink-700/60">
              Tell the assistant what's going on — it'll help prep for your doctor visit.
            </p>
          </div>
          {scanLabel && <Badge tone="pine">Re: {scanLabel}</Badge>}
        </div>

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-2 py-6">
            {scanData && (
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                  <Bot size={16} />
                </span>
                <ScanResultCard scan={scanData} />
              </div>
            )}

            {!hasContent && (
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                  <Bot size={16} />
                </span>
                <div className="max-w-[80%] pt-1 text-sm text-ink-900">
                  Hi, I'm the PocketDoc AI assistant. Tell me what's going on — how long it's
                  been happening, whether it itches or hurts, anything that seems to trigger it —
                  and I'll help get you ready for a doctor.
                </div>
              </div>
            )}

            {messages.map((m, i) => {
              const isLastAssistant = m.role === "assistant" && i === messages.length - 1;
              return (
                <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <div className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                    {m.role === "assistant" && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                        <Bot size={16} />
                      </span>
                    )}
                    <div
                      className={`max-w-[75%] text-sm leading-relaxed ${
                        m.role === "user"
                          ? "rounded-2xl bg-pine-700 px-4 py-2.5 text-white"
                          : "pt-1 text-ink-900"
                      }`}
                    >
                      {m.content ? (
                        m.role === "assistant" ? <MarkdownLite text={m.content} /> : m.content
                      ) : (
                        streaming && isLastAssistant ? (
                          <Loader2 size={14} className="animate-spin text-ink-700/40" />
                        ) : ""
                      )}
                    </div>
                  </div>

                  {m.role === "assistant" && m.content && (
                    <div className="ml-11 mt-1.5 flex items-center gap-1">
                      <button
                        onClick={() => copyMessage(i, m.content)}
                        title="Copy"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-ink-700/40 hover:bg-mist-200 hover:text-ink-700"
                      >
                        {copiedIndex === i ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                      {isLastAssistant && !streaming && (
                        <button
                          onClick={() => {
                            const priorUser = [...messages].reverse().find((mm) => mm.role === "user");
                            if (priorUser) {
                              setMessages((prev) => prev.slice(0, -2));
                              send(priorUser.content);
                            }
                          }}
                          title="Regenerate response"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-ink-700/40 hover:bg-mist-200 hover:text-ink-700"
                        >
                          <RotateCcw size={13} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {chatError && (
              <div className="ml-11 flex flex-col gap-2 rounded-xl border border-coral-200 bg-coral-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2">
                  <chatError.icon size={15} className="mt-0.5 shrink-0 text-coral-600" />
                  <div>
                    <p className="text-sm font-medium text-coral-800">{chatError.hint}</p>
                    {chatError.detail && <p className="mt-0.5 text-xs text-coral-700/70">{chatError.detail}</p>}
                  </div>
                </div>
                {lastFailedText && (
                  <Button variant="secondary" size="sm" onClick={retry} className="shrink-0">
                    <RotateCcw size={13} /> Retry
                  </Button>
                )}
              </div>
            )}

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

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-pine-100 bg-mist-100/60 px-2 py-4">
            <div className="flex items-center gap-2 rounded-full border border-pine-100 bg-white px-2 py-1.5 shadow-card">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(draft)}
                placeholder="Describe your symptoms..."
                disabled={streaming}
                className="flex-1 bg-transparent px-3 py-2 text-sm outline-none disabled:opacity-60"
              />
              <button
                onClick={() => send(draft)}
                disabled={streaming || !draft.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine-700 text-white disabled:opacity-40"
              >
                {streaming ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-xs text-ink-700/50">
                <Sparkles size={12} /> General guidance only, not a diagnosis.
              </p>
              <Button
                variant="coral"
                size="sm"
                disabled={!hasContent}
                onClick={connectToDoctor}
              >
                <Stethoscope size={13} /> Connect to a doctor
              </Button>
            </div>
          </div>
        </div>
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
