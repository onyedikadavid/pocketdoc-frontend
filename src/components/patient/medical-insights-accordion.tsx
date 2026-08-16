"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle, AlertOctagon, Activity, Pill, Stethoscope, PhoneCall } from "lucide-react";
import type { MedicalInsights } from "@/types";

const sections: {
  key: keyof MedicalInsights;
  label: string;
  icon: typeof HelpCircle;
}[] = [
  { key: "meaning", label: "What this means", icon: HelpCircle },
  { key: "causes", label: "Common causes", icon: AlertOctagon },
  { key: "consequences_and_effects", label: "Symptoms & complications", icon: Activity },
  { key: "solutions_and_remedies", label: "Home care & remedies", icon: Pill },
  { key: "recommended_action", label: "Recommended next step", icon: Stethoscope },
  { key: "doctor_consultation_advice", label: "When to see a doctor", icon: PhoneCall },
];

export function MedicalInsightsAccordion({ insights }: { insights: MedicalInsights }) {
  const [open, setOpen] = useState<string | null>("meaning");

  return (
    <div className="flex flex-col divide-y divide-pine-100 overflow-hidden rounded-2xl border border-pine-100 bg-white">
      {sections.map((s) => {
        const value = insights[s.key];
        const isOpen = open === s.key;
        const items = Array.isArray(value) ? value : [value];

        return (
          <div key={s.key}>
            <button
              onClick={() => setOpen(isOpen ? null : s.key)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <span className="flex items-center gap-2.5">
                <s.icon size={15} className="shrink-0 text-pine-600" />
                <span className="text-sm font-medium text-ink-900">{s.label}</span>
              </span>
              <ChevronDown
                size={16}
                className={`shrink-0 text-ink-700/40 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-4">
                {Array.isArray(value) ? (
                  <ul className="flex flex-col gap-1.5">
                    {items.map((item, i) => (
                      <li key={i} className="flex gap-2 text-sm text-ink-700/80">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-pine-400" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm leading-relaxed text-ink-700/80">{value}</p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
