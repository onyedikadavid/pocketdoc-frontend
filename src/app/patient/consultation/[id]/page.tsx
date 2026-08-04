"use client";

import { useState } from "react";
import { use } from "react";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Video,
  MessageSquare,
  Send,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  FileText,
  Pill,
} from "lucide-react";
import type { ChatMessage } from "@/types";

const seedMessages: ChatMessage[] = [
  { id: "1", sender: "doctor", text: "Hi! I've reviewed your scan — walk me through when the rash started.", time: "3:41 PM" },
  { id: "2", sender: "patient", text: "About 4 days ago, mostly on my forearm. It's itchy but not painful.", time: "3:42 PM" },
  { id: "3", sender: "doctor", text: "Got it. Any new soaps, detergents, or fabrics recently?", time: "3:43 PM" },
];

export default function ConsultationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [tab, setTab] = useState<"chat" | "video">("video");
  const [messages, setMessages] = useState(seedMessages);
  const [draft, setDraft] = useState("");
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  function send() {
    if (!draft.trim()) return;
    setMessages((m) => [
      ...m,
      { id: String(m.length + 1), sender: "patient", text: draft, time: "Now" },
    ]);
    setDraft("");
  }

  if (ended) {
    return (
      <PatientShell>
        <div className="mx-auto max-w-xl">
          <Card className="p-8">
            <Badge tone="pine">Consultation complete</Badge>
            <h1 className="mt-4 font-display text-2xl font-medium text-ink-900">Visit summary</h1>
            <p className="mt-1 text-sm text-ink-700/60">With Dr. Amara Chukwu · Dermatologist</p>

            <div className="mt-6 rounded-xl bg-mist-100 p-4">
              <p className="text-sm font-medium text-ink-900">Assessment</p>
              <p className="mt-1 text-sm text-ink-700/70">
                Likely contact dermatitis from a new detergent. Recommended a topical
                corticosteroid and an antihistamine for itching; follow up in 7 days if
                symptoms persist.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-pine-100 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                  <Pill size={18} />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink-900">Prescription issued</p>
                  <p className="text-xs text-ink-700/60">2 medications · ready for pharmacy</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button href="/patient/pharmacy" variant="coral" className="flex-1">
                Order prescription
              </Button>
              <Button href="/patient/records" variant="secondary">
                <FileText size={16} /> View records
              </Button>
            </div>
          </Card>
        </div>
      </PatientShell>
    );
  }

  return (
    <PatientShell>
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-pine-100 p-4">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=64&h=64&fit=crop&crop=faces"
                className="h-9 w-9 rounded-full object-cover"
                alt=""
              />
              <div>
                <p className="text-sm font-medium text-ink-900">Dr. Amara Chukwu</p>
                <p className="text-xs text-pine-600">● Connected</p>
              </div>
            </div>
            <div className="flex gap-1 rounded-lg bg-mist-200 p-1">
              <button
                onClick={() => setTab("video")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  tab === "video" ? "bg-white text-ink-900 shadow-sm" : "text-ink-700/60"
                }`}
              >
                <Video size={14} /> Video
              </button>
              <button
                onClick={() => setTab("chat")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  tab === "chat" ? "bg-white text-ink-900 shadow-sm" : "text-ink-700/60"
                }`}
              >
                <MessageSquare size={14} /> Chat
              </button>
            </div>
          </div>

          {tab === "video" ? (
            <div className="relative flex flex-1 items-center justify-center bg-ink-900 min-h-[420px]">
              <img
                src="https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=800&q=80"
                alt="Doctor on video call"
                className="h-full w-full object-cover opacity-90"
              />
              <div className="absolute bottom-4 right-4 h-28 w-20 overflow-hidden rounded-lg border-2 border-white/30 bg-pine-800">
                <img
                  src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80"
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
                <button
                  onClick={() => setCamOff((v) => !v)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/25"
                >
                  {camOff ? <VideoOff size={18} /> : <Video size={18} />}
                </button>
                <button
                  onClick={() => setEnded(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-500 text-white hover:bg-coral-600"
                >
                  <PhoneOff size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              <div className="flex-1 space-y-4 overflow-y-auto p-4 min-h-[360px]">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender === "patient" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        m.sender === "patient"
                          ? "bg-pine-700 text-white"
                          : "bg-mist-200 text-ink-900"
                      }`}
                    >
                      {m.text}
                      <p className={`mt-1 text-[10px] ${m.sender === "patient" ? "text-pine-100/70" : "text-ink-700/50"}`}>
                        {m.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 border-t border-pine-100 p-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder="Type a message"
                  className="flex-1 rounded-full border border-pine-100 px-4 py-2.5 text-sm outline-none focus:border-pine-400"
                />
                <button
                  onClick={send}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-700 text-white"
                >
                  <Send size={16} />
                </button>
              </div>
              <div className="border-t border-pine-100 p-3">
                <Button variant="secondary" size="sm" className="w-full" onClick={() => setEnded(true)}>
                  End consultation
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-base font-medium text-ink-900">Patient overview</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-700/60">Reason for visit</dt>
              <dd className="font-medium text-ink-900">Skin rash</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-700/60">Age</dt>
              <dd className="font-medium text-ink-900">29</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-700/60">Allergies</dt>
              <dd className="font-medium text-ink-900">Penicillin</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-700/60">Last scan triage</dt>
              <dd><Badge tone="amber">moderate</Badge></dd>
            </div>
          </dl>
        </Card>
      </div>
    </PatientShell>
  );
}
