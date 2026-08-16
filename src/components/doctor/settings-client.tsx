"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Upload, CheckCircle2, Clock, User, Stethoscope, CreditCard } from "lucide-react";

interface DoctorProfile {
  specialty: string;
  licenseNo: string;
  licenseDocUrl: string | null;
  bio: string | null;
  yearsExp: number;
  consultFee: number;
  available: boolean;
  verified: boolean;
}

const specialties = ["General Practitioner", "Dermatologist", "Pediatrician"];

const inputClass =
  "mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-pine-400";

export function DoctorSettingsClient({
  name,
  email,
  profile,
}: {
  name: string;
  email: string;
  profile: DoctorProfile;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    specialty: profile.specialty,
    licenseNo: profile.licenseNo,
    bio: profile.bio ?? "",
    yearsExp: String(profile.yearsExp),
    consultFee: String(profile.consultFee),
    available: profile.available,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [docUrl, setDocUrl] = useState(profile.licenseDocUrl);
  const [verified, setVerified] = useState(profile.verified);

  async function save() {
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/doctor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setUploadError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/doctor/verification-document", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error ?? "Upload failed.");
        return;
      }
      setDocUrl(data.licenseDocUrl);
      setVerified(false);
    } catch {
      setUploadError("Something went wrong. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center gap-2">
          <User size={16} className="text-pine-300" />
          <h2 className="font-display text-lg font-medium text-white">Account</h2>
        </div>
        <div className="mt-4 space-y-1 text-sm">
          <p className="font-medium text-white">{name}</p>
          <p className="text-white/50">{email}</p>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2">
            <Stethoscope size={16} className="text-pine-300" />
            <h3 className="font-medium text-white">Professional details</h3>
          </div>

          <div className="mt-4 grid gap-3">
            <div>
              <label className="text-xs font-medium text-white/60">Specialty</label>
              <select
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                className={inputClass}
              >
                {specialties.map((s) => (
                  <option key={s} value={s} className="bg-navy-900">{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-white/60">License number</label>
              <input
                value={form.licenseNo}
                onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-white/60">Years of experience</label>
              <input
                type="number"
                min={0}
                value={form.yearsExp}
                onChange={(e) => setForm({ ...form, yearsExp: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-white/60">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={4}
                className={inputClass}
                placeholder="Tell patients about your background and areas of focus."
              />
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2">
            <CreditCard size={16} className="text-pine-300" />
            <h3 className="font-medium text-white">Consultation rate</h3>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-sm text-white/50">₦</span>
            <input
              type="number"
              min={0}
              value={form.consultFee}
              onChange={(e) => setForm({ ...form, consultFee: e.target.value })}
              className="w-32 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-pine-400"
            />
            <span className="text-xs text-white/40">per consultation</span>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm({ ...form, available: e.target.checked })}
              className="h-4 w-4 rounded border-white/30"
            />
            Available for new bookings
          </label>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button size="md" disabled={saving} onClick={save}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
          {saved && (
            <span className="flex items-center gap-1 text-sm font-medium text-pine-300">
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 h-fit">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-pine-300" />
            <h2 className="font-display text-lg font-medium text-white">Verification</h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              verified ? "bg-pine-500/20 text-pine-300" : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {verified ? "Verified" : "Pending review"}
          </span>
        </div>

        <p className="mt-3 text-sm text-white/60">
          Upload a photo or PDF of your medical license or certification. An admin
          reviews this manually before your account shows as verified to patients.
        </p>

        {docUrl && (
          <a
            href={docUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-pine-300 hover:bg-white/10"
          >
            <FileText size={16} /> View current document
          </a>
        )}

        <div
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-white/5 px-6 py-10 text-center transition-colors hover:bg-white/10"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-pine-300">
            {uploading ? <Clock size={18} className="animate-pulse" /> : <Upload size={18} />}
          </span>
          <p className="mt-3 text-sm font-medium text-white">
            {uploading ? "Uploading..." : docUrl ? "Replace document" : "Upload document"}
          </p>
          <p className="mt-1 text-xs text-white/50">PDF, JPG, or PNG, up to 10MB</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
        />
        {uploadError && <p className="mt-3 text-sm font-medium text-coral-400">{uploadError}</p>}
      </div>
    </div>
  );
}
