"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, Badge } from "@/components/ui/card";
import { Search, Star, Stethoscope, Sparkles, Baby, SlidersHorizontal, ScanLine, MessageCircle } from "lucide-react";

interface DoctorCard {
  id: string;
  name: string;
  specialty: string;
  avatarUrl: string;
  rating: number;
  reviewCount: number;
  yearsExp: number;
  consultFee: number;
  available: boolean;
}

const specialtyFilters = [
  { label: "All", icon: SlidersHorizontal },
  { label: "General Practitioner", icon: Stethoscope },
  { label: "Dermatologist", icon: Sparkles },
  { label: "Pediatrician", icon: Baby },
];

export function DoctorDiscoveryClient({ doctors, scanId }: { doctors: DoctorCard[]; scanId?: string }) {
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [hasPrecareSummary, setHasPrecareSummary] = useState(false);

  useEffect(() => {
    setHasPrecareSummary(!!sessionStorage.getItem("pocketdoc_precare_summary"));
  }, []);

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const matchesQuery = d.name.toLowerCase().includes(query.toLowerCase());
      const matchesSpecialty = specialty === "All" || d.specialty === specialty;
      return matchesQuery && matchesSpecialty;
    });
  }, [doctors, query, specialty]);

  return (
    <>
      {(scanId || hasPrecareSummary) && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-pine-200 bg-pine-50 px-4 py-3 text-sm text-pine-800">
          {scanId ? <ScanLine size={16} className="shrink-0" /> : <MessageCircle size={16} className="shrink-0" />}
          {scanId
            ? "Booking with your recent scan attached — the doctor will see your results."
            : "Booking with your AI pre-consultation summary attached — the doctor will see it."}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-700/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doctors by name"
            className="w-full rounded-xl border border-pine-100 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-pine-400"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {specialtyFilters.map((f) => (
            <button
              key={f.label}
              onClick={() => setSpecialty(f.label)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                specialty === f.label
                  ? "border-pine-700 bg-pine-700 text-white"
                  : "border-pine-100 bg-white text-ink-700/70 hover:border-pine-300"
              }`}
            >
              <f.icon size={14} /> {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-sm text-ink-700/60">
          No doctors match yet — once doctors sign up on PocketDoc, they&apos;ll show up here.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((d) => (
            <Link key={d.id} href={scanId ? `/patient/doctors/${d.id}?scanId=${scanId}` : `/patient/doctors/${d.id}`}>
              <Card className="flex gap-4 p-5 transition-shadow hover:shadow-soft">
                <img src={d.avatarUrl} alt={d.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-ink-900">{d.name}</p>
                      <p className="text-sm text-ink-700/60">{d.specialty}</p>
                    </div>
                    <Badge tone={d.available ? "pine" : "neutral"}>{d.available ? "Available" : "Away"}</Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs text-ink-700/60">
                    <span className="flex items-center gap-1 text-amber-500">
                      <Star size={12} fill="currentColor" /> {d.rating.toFixed(1)} ({d.reviewCount})
                    </span>
                    <span>{d.yearsExp} yrs exp</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-medium text-ink-900">₦{d.consultFee.toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
