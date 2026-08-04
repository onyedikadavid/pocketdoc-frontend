"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PatientShell } from "@/components/layout/patient-shell";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, Star, Stethoscope, Sparkles, Baby, SlidersHorizontal } from "lucide-react";
import { mockDoctors } from "@/lib/mock-data";

const specialtyFilters = [
  { label: "All", icon: SlidersHorizontal },
  { label: "General Practitioner", icon: Stethoscope },
  { label: "Dermatologist", icon: Sparkles },
  { label: "Pediatrician", icon: Baby },
];

export default function DoctorDiscoveryPage() {
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("All");

  const doctors = useMemo(() => {
    return mockDoctors.filter((d) => {
      const matchesQuery = d.name.toLowerCase().includes(query.toLowerCase());
      const matchesSpecialty = specialty === "All" || d.specialty === specialty;
      return matchesQuery && matchesSpecialty;
    });
  }, [query, specialty]);

  return (
    <PatientShell active="Find Doctors">
      <h1 className="font-display text-2xl font-medium text-ink-900">Find a doctor</h1>
      <p className="mt-1 text-sm text-ink-700/70">Board-certified specialists, available now.</p>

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

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {doctors.map((d) => (
          <Link key={d.id} href={`/patient/doctors/${d.id}`}>
            <Card className="flex gap-4 p-5 transition-shadow hover:shadow-soft">
              <img src={d.avatarUrl} alt={d.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-ink-900">{d.name}</p>
                    <p className="text-sm text-ink-700/60">{d.specialty}</p>
                  </div>
                  <Badge tone={d.available ? "pine" : "neutral"}>
                    {d.available ? "Available" : "Away"}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs text-ink-700/60">
                  <span className="flex items-center gap-1 text-amber-500">
                    <Star size={12} fill="currentColor" /> {d.rating} ({d.reviewCount})
                  </span>
                  <span>{d.yearsExp} yrs exp</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-ink-900">₦{d.consultFee.toLocaleString()}</span>
                  <span className="text-xs text-pine-700">{d.nextSlot}</span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </PatientShell>
  );
}
