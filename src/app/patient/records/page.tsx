"use client";

import { useState } from "react";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, User, Bell, Lock, ScanLine } from "lucide-react";
import { mockScanHistory } from "@/lib/mock-data";

const tabs = ["Skin Log", "Medical Documents", "Account Settings"] as const;

const documents = [
  { title: "Blood panel — Jul 2026", type: "Lab result" },
  { title: "Consultation summary — Dr. Okoro", type: "Visit note" },
  { title: "Vaccination record", type: "Document" },
];

export default function RecordsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Skin Log");

  return (
    <PatientShell active="Health Records">
      <h1 className="font-display text-2xl font-medium text-ink-900">Health records</h1>
      <p className="mt-1 text-sm text-ink-700/70">Your scans, documents, and account, all in one place.</p>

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
          {mockScanHistory.map((s) => (
            <Card key={s.id} className="flex gap-4 p-4">
              <img src={s.imageUrl} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <div className="flex-1">
                <p className="font-medium text-ink-900">{s.predictions[0].label}</p>
                <p className="text-xs text-ink-700/60">{s.createdAt}</p>
                <Badge tone={s.triageLevel === "urgent" ? "coral" : "amber"} className="mt-2">
                  {s.triageLevel}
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
              <button className="flex h-9 w-9 items-center justify-center rounded-full bg-mist-200 text-ink-700">
                <Download size={15} />
              </button>
            </Card>
          ))}
        </div>
      )}

      {tab === "Account Settings" && (
        <div className="mt-6 flex flex-col gap-4 max-w-lg">
          <Card className="flex items-center gap-3 p-4">
            <User size={18} className="text-pine-700" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-900">Profile details</p>
              <p className="text-xs text-ink-700/60">Name, age, gender, contact</p>
            </div>
            <Button variant="secondary" size="sm">Edit</Button>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <Bell size={18} className="text-pine-700" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-900">Notifications</p>
              <p className="text-xs text-ink-700/60">Appointment reminders, order updates</p>
            </div>
            <Button variant="secondary" size="sm">Manage</Button>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <Lock size={18} className="text-pine-700" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-900">Privacy & security</p>
              <p className="text-xs text-ink-700/60">Password, data sharing, HIPAA disclosures</p>
            </div>
            <Button variant="secondary" size="sm">Manage</Button>
          </Card>
        </div>
      )}
    </PatientShell>
  );
}
