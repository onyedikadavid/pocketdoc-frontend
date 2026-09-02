"use client";

import { useState } from "react";
import { Card, Badge } from "@/components/ui/card";
import { MedicalInsightsAccordion } from "@/components/patient/medical-insights-accordion";
import { Sparkles, Image as ImageIcon, ScanLine } from "lucide-react";
import type { MedicalInsights, ModelPrediction } from "@/types";

type Tone = "coral" | "amber" | "pine" | "neutral";

function triageDisplay(raw: string): { label: string; tone: Tone; desc: string } {
  const s = raw.toLowerCase();
  if (s.includes("urgent") || s.includes("high")) {
    return { label: raw, tone: "coral", desc: "We recommend consulting a dermatologist as soon as possible." };
  }
  if (s.includes("moderate") || s.includes("medium")) {
    return { label: raw, tone: "amber", desc: "Worth a specialist review within the next few days." };
  }
  if (s.includes("low")) {
    return { label: raw, tone: "pine", desc: "Monitor at home; consult a doctor if it persists or worsens." };
  }
  return { label: raw || "Unknown", tone: "neutral", desc: "Confirm this result with a specialist." };
}

export interface ScanDisplayData {
  imageUrl: string;
  heatmapImage?: string | null;
  predictions: ModelPrediction[];
  triageLevel: string;
  insights?: MedicalInsights | null;
}

// The scan's visual result, shown inline in the chat as its own attachment
// card — image, triage badge, top-3 predictions, and the heatmap toggle.
export function ScanResultCard({ scan }: { scan: ScanDisplayData }) {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const triage = triageDisplay(scan.triageLevel);
  const displayedImage = showHeatmap && scan.heatmapImage ? scan.heatmapImage : scan.imageUrl;

  return (
    <Card className="max-w-md p-5">
      <div className="flex gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
          <img src={displayedImage} alt="Skin scan" className="h-full w-full object-cover" />
          {showHeatmap && (
            <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white">
              AI focus
            </span>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-medium text-ink-900">Your scan result</h3>
            <Badge tone={triage.tone}>{triage.label}</Badge>
          </div>
          <p className="mt-1.5 text-xs text-ink-700/70">{triage.desc}</p>
        </div>
      </div>

      {scan.heatmapImage && (
        // Filled/solid so it reads clearly as an actionable control, not
        // just faint decoration next to the result.
        <button
          onClick={() => setShowHeatmap((v) => !v)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-pine-700 py-2.5 text-sm font-medium text-white shadow-card transition-colors hover:bg-pine-800"
        >
          {showHeatmap ? <ImageIcon size={14} /> : <Sparkles size={14} />}
          {showHeatmap ? "Show original photo" : "Show AI focus area"}
        </button>
      )}

      <div className="mt-5 flex flex-col gap-3">
        {scan.predictions.slice(0, 3).map((p, i) => (
          <div key={p.class_name}>
            <div className="flex items-center justify-between text-sm">
              <span className={i === 0 ? "font-medium text-ink-900" : "text-ink-700/70"}>{p.class_name}</span>
              <span className="font-mono text-xs text-ink-700/60">{Math.round(p.confidence * 100)}%</span>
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

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-mist-100 p-3">
        <ScanLine size={14} className="mt-0.5 shrink-0 text-ink-700/60" />
        <p className="text-xs leading-relaxed text-ink-700/60">
          This AI result is a triage aid, not a diagnosis. Confirm with a licensed dermatologist
          before starting any treatment.
        </p>
      </div>

      {scan.insights && (
        <div className="mt-5">
          <MedicalInsightsAccordion insights={scan.insights} />
        </div>
      )}
    </Card>
  );
}
