"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Camera, Sun, Ruler, Focus, AlertTriangle, RefreshCcw, MessageCircle } from "lucide-react";

type Stage = "capture" | "processing" | "error";

// How long to wait for the model before giving up and showing a timeout error.
const SCAN_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

const guidelines = [
  { icon: Sun, text: "Use bright, even, natural light" },
  { icon: Ruler, text: "Hold the camera 15–20cm from the area" },
  { icon: Focus, text: "Keep the area in sharp focus, fill the frame" },
];

export default function ScannerPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("capture");
  const [preview, setPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function handleFile(file: File) {
    setPreview(URL.createObjectURL(file));
    setStage("processing");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SCAN_TIMEOUT_MS);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/scan", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });
      const data = await res.json();

      if (!res.ok || data.success === false) {
        setErrorMsg(data.error ?? "Scan failed.");
        setStage("error");
        return;
      }

      // The scan is saved server-side (see /api/scan) and the result now
      // lives in the AI chat, not on this page — the chatbot fetches the
      // full scan (image, heatmap, predictions, insights) by scanId and
      // opens the conversation already primed with it.
      if (data.scan_id) {
        router.push(`/patient/chatbot?scanId=${data.scan_id}`);
      } else {
        // Persistence failed server-side for some reason — don't strand the
        // person on a dead end, just drop them into a general chat instead.
        router.push("/patient/chatbot");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMsg(
          "This scan timed out after 5 minutes. Your model service may be slow to respond, asleep (cold start), or unreachable — check AI_MODEL_API_URL and try again."
        );
      } else {
        setErrorMsg("Couldn't reach the model service. Check AI_MODEL_API_URL in .env.");
      }
      setStage("error");
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function reset() {
    setStage("capture");
    setPreview(null);
    setErrorMsg("");
  }

  return (
    <PatientShell active="AI Scanner">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-2xl font-medium text-ink-900">AI Skin Scanner</h1>
        <p className="mt-1 text-sm text-ink-700/70">
          Upload a photo for an instant AI-assisted triage — the AI assistant will walk you
          through the result.
        </p>

        {stage === "capture" && (
          <Card className="mt-6 p-8">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-pine-200 bg-pine-50/50 px-6 py-16 text-center transition-colors hover:bg-pine-50"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-pine-700 shadow-card">
                <Upload size={22} />
              </span>
              <p className="mt-4 font-medium text-ink-900">Upload or take a photo</p>
              <p className="mt-1 text-sm text-ink-700/60">JPG or PNG, up to 10MB</p>
              <div className="mt-5 flex gap-3">
                <Button size="sm" variant="primary">
                  <Upload size={14} /> Choose file
                </Button>
                <Button size="sm" variant="secondary">
                  <Camera size={14} /> Use camera
                </Button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {guidelines.map((g) => (
                <div key={g.text} className="flex items-start gap-2 rounded-xl bg-mist-100 p-3">
                  <g.icon size={16} className="mt-0.5 shrink-0 text-pine-600" />
                  <p className="text-xs text-ink-700/80">{g.text}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => router.push("/patient/chatbot")}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-pine-100 bg-mist-100 py-3 text-sm font-medium text-pine-700 hover:bg-mist-200"
            >
              <MessageCircle size={15} /> Not sure? Talk to the AI assistant first
            </button>
          </Card>
        )}

        {stage === "processing" && preview && (
          <Card className="mt-6 flex flex-col items-center gap-6 p-10 text-center">
            <div className="relative h-48 w-48 overflow-hidden rounded-2xl">
              <img src={preview} alt="Uploaded scan" className="h-full w-full object-cover" />
              <div className="absolute left-0 right-0 h-14 bg-gradient-to-b from-transparent via-white/60 to-transparent animate-scanline" />
            </div>
            <div>
              <p className="font-display text-lg font-medium text-ink-900">Analyzing your photo…</p>
              <p className="mt-1 text-sm text-ink-700/60">
                PocketDoc is doing what it <br />
                does best — analyzing your image, please wait…
              </p>
            </div>
          </Card>
        )}

        {stage === "error" && (
          <Card className="mt-6 p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral-500/10 text-coral-600">
              <AlertTriangle size={22} />
            </span>
            <p className="mt-4 font-medium text-ink-900">Couldn't complete the scan</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-700/60">{errorMsg}</p>
            <Button variant="secondary" size="sm" className="mt-5" onClick={reset}>
              <RefreshCcw size={14} /> Try again
            </Button>
          </Card>
        )}
      </div>
    </PatientShell>
  );
}
