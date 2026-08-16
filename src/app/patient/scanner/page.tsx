"use client";

import { useRef, useState } from "react";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MedicalInsightsAccordion } from "@/components/patient/medical-insights-accordion";
import {
  Upload,
  Camera,
  Sun,
  Ruler,
  Focus,
  ScanLine,
  AlertTriangle,
  Stethoscope,
  RefreshCcw,
  Sparkles,
  Image as ImageIcon,
  MessageCircle,
} from "lucide-react";
import type { ModelPrediction, MedicalInsights } from "@/types";

type Stage = "capture" | "processing" | "result" | "error";
type Tone = "coral" | "amber" | "pine" | "neutral";

// How long to wait for the model before giving up and showing a timeout error.
const SCAN_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

const guidelines = [
  { icon: Sun, text: "Use bright, even, natural light" },
  { icon: Ruler, text: "Hold the camera 15–20cm from the area" },
  { icon: Focus, text: "Keep the area in sharp focus, fill the frame" },
];

// Normalizes whatever string your FastAPI sends (e.g. "Low Risk", "Urgent",
// "High Risk") into a badge tone + short label, without hardcoding an exact
// enum — safe even if your model's wording changes later.
function triageDisplay(raw: string): { label: string; tone: Tone; desc: string } {
  const s = raw.toLowerCase();
  if (s.includes("urgent") || s.includes("high")) {
    return {
      label: raw,
      tone: "coral",
      desc: "We recommend consulting a dermatologist as soon as possible.",
    };
  }
  if (s.includes("moderate") || s.includes("medium")) {
    return {
      label: raw,
      tone: "amber",
      desc: "Worth a specialist review within the next few days.",
    };
  }
  if (s.includes("low")) {
    return {
      label: raw,
      tone: "pine",
      desc: "Monitor at home; consult a doctor if it persists or worsens.",
    };
  }
  return { label: raw || "Unknown", tone: "neutral", desc: "Confirm this result with a specialist." };
}

export default function ScannerPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("capture");
  const [preview, setPreview] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<ModelPrediction[]>([]);
  const [triageLevel, setTriageLevel] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [heatmapImage, setHeatmapImage] = useState<string>("");
  const [explanationDesc, setExplanationDesc] = useState<string>("");
  const [insights, setInsights] = useState<MedicalInsights | null>(null);
  const [scanId, setScanId] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);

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

      setPredictions(data.top_3_predictions ?? []);
      setTriageLevel(data.triage_level ?? "");
      setHeatmapImage(data.explanation?.heatmap_image ?? "");
      setExplanationDesc(data.explanation?.description ?? "");
      setInsights(data.explanation?.insights ?? null);
      setScanId(data.scan_id ?? null);
      setShowHeatmap(false);
      setStage("result");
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
    setPredictions([]);
    setHeatmapImage("");
    setInsights(null);
    setScanId(null);
    setShowHeatmap(false);
  }

  const triage = triageDisplay(triageLevel);
  const doctorHref = scanId ? `/patient/doctors?scanId=${scanId}` : "/patient/doctors";
  const displayedImage = showHeatmap && heatmapImage ? heatmapImage : preview;

  return (
    <PatientShell active="AI Scanner">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-2xl font-medium text-ink-900">AI Skin Scanner</h1>
        <p className="mt-1 text-sm text-ink-700/70">
          Upload a photo for an instant AI-assisted triage.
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
              onClick={() => (window.location.href = "/patient/chatbot")}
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

        {stage === "result" && preview && (
          <div className="mt-6 flex flex-col gap-6">
            <Card className="p-6">
              <div className="flex gap-5">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl">
                  <img src={displayedImage ?? preview} alt="Scan" className="h-full w-full object-cover" />
                  {showHeatmap && (
                    <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white">
                      AI focus
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-medium text-ink-900">AI Result</h2>
                    <Badge tone={triage.tone}>{triage.label}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-ink-700/70">{triage.desc}</p>
                </div>
              </div>

              {heatmapImage && (
                <button
                  onClick={() => setShowHeatmap((v) => !v)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-pine-100 bg-pine-50/60 py-2.5 text-sm font-medium text-pine-700 hover:bg-pine-50"
                >
                  {showHeatmap ? <ImageIcon size={14} /> : <Sparkles size={14} />}
                  {showHeatmap ? "Show original photo" : "Show AI focus area"}
                </button>
              )}
              {showHeatmap && explanationDesc && (
                <p className="mt-2 text-center text-xs text-ink-700/50">{explanationDesc}</p>
              )}

              <div className="mt-6 flex flex-col gap-3">
                {predictions.slice(0, 3).map((p, i) => (
                  <div key={p.class_name}>
                    <div className="flex items-center justify-between text-sm">
                      <span className={i === 0 ? "font-medium text-ink-900" : "text-ink-700/70"}>
                        {p.class_name}
                      </span>
                      <span className="font-mono text-xs text-ink-700/60">
                        {Math.round(p.confidence * 100)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-mist-200">
                      <div
                        className={`h-full rounded-full ${i === 0 ? "bg-pine-700" : "bg-pine-300"}`}
                        style={{ width: `${Math.round(p.confidence * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-start gap-2 rounded-xl bg-mist-100 p-3">
                <ScanLine size={14} className="mt-0.5 shrink-0 text-ink-700/60" />
                <p className="text-xs leading-relaxed text-ink-700/60">
                  This AI result is a triage aid, not a diagnosis. Confirm with a licensed
                  dermatologist before starting any treatment.
                </p>
              </div>
            </Card>

            {insights && (
              <div>
                <h3 className="mb-3 px-1 font-display text-base font-medium text-ink-900">
                  Understanding your result
                </h3>
                <MedicalInsightsAccordion insights={insights} />
              </div>
            )}

            <div className="flex gap-3">
              <Button href={doctorHref} variant="coral" size="md" className="flex-1">
                <Stethoscope size={16} /> Connect to a doctor
              </Button>
              <Button variant="secondary" size="md" onClick={reset}>
                <RefreshCcw size={16} /> New scan
              </Button>
            </div>
          </div>
        )}
      </div>
    </PatientShell>
  );
}
