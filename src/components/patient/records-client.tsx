"use client";

import { useState } from "react";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, ScanLine } from "lucide-react";
import { AccountSettingsClient } from "@/components/patient/account-settings-client";

const tabs = ["Skin Log", "Medical Documents", "Account Settings"] as const;

interface ScanItem {
  id: string;
  imageUrl: string;
  topLabel: string;
  triageLevel: "LOW" | "MODERATE" | "URGENT";
  createdAt: string;
}

const documents = [
  { title: "Sample: Blood panel", type: "Lab result (demo placeholder)" },
  { title: "Sample: Vaccination record", type: "Document (demo placeholder)" },
];

export function RecordsClient({
  scans,
  name,
  email,
  profile,
}: {
  scans: ScanItem[];
  name: string;
  email: string;
  profile: {
    age: number | null;
    gender: string | null;
    allergies: string[];
    chronicConditions: string[];
    emergencyContact: string | null;
    emergencyPhone: string | null;
  };
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Skin Log");

  return (
    <>
      <div className="mt-6 flex gap-2 border-b border-pine-100">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              tab === t ? "border-pine-700 text-pine-700" : "border-transparent text-ink-700/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Skin Log" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {scans.length === 0 && (
            <p className="text-sm text-ink-700/60 sm:col-span-2">
              No scans yet — run one from the AI Scanner to build your skin log.
            </p>
          )}
          {scans.map((s) => (
            <Card key={s.id} className="flex gap-4 p-4">
              <img src={s.imageUrl} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <div className="flex-1">
                <p className="font-medium text-ink-900">{s.topLabel}</p>
                <p className="text-xs text-ink-700/60">{s.createdAt}</p>
                <Badge tone={s.triageLevel === "URGENT" ? "coral" : s.triageLevel === "MODERATE" ? "amber" : "pine"} className="mt-2">
                  {s.triageLevel.toLowerCase()}
                </Badge>
              </div>
            </Card>
          ))}
          <Button href="/patient/scanner" variant="secondary" className="sm:col-span-2">
            <ScanLine size={16} /> Run a new scan
          </Button>
        </div>
      )}

      {tab === "Medical Documents" && (
        <div className="mt-6 flex flex-col gap-3">
          <p className="text-xs text-ink-700/50">
            Document storage (Cloudinary/S3) isn&apos;t wired up yet — these are placeholders showing the intended layout.
          </p>
          {documents.map((d) => (
            <Card key={d.title} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
                  <FileText size={18} />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink-900">{d.title}</p>
                  <p className="text-xs text-ink-700/60">{d.type}</p>
                </div>
              </div>
              <button disabled className="flex h-9 w-9 items-center justify-center rounded-full bg-mist-200 text-ink-700/40">
                <Download size={15} />
              </button>
            </Card>
          ))}
        </div>
      )}

      {tab === "Account Settings" && <AccountSettingsClient name={name} email={email} profile={profile} />}
    </>
  );
}
