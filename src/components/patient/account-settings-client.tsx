"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Bell, Lock } from "lucide-react";

interface Profile {
  age: number | null;
  gender: string | null;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: string | null;
  emergencyPhone: string | null;
}

export function AccountSettingsClient({
  name,
  email,
  profile,
}: {
  name: string;
  email: string;
  profile: Profile;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    age: profile.age?.toString() ?? "",
    gender: profile.gender ?? "",
    allergies: profile.allergies.join(", "),
    chronicConditions: profile.chronicConditions.join(", "),
    emergencyContact: profile.emergencyContact ?? "",
    emergencyPhone: profile.emergencyPhone ?? "",
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await fetch("/api/patient/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-4 max-w-lg">
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <User size={18} className="text-pine-700" />
          <div className="flex-1">
            <p className="text-sm font-medium text-ink-900">{name}</p>
            <p className="text-xs text-ink-700/60">{email}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setEditing((v) => !v)}>
            {editing ? "Close" : "Edit"}
          </Button>
        </div>

        {editing && (
          <div className="mt-4 grid gap-3 border-t border-pine-100 pt-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-ink-700">Age</label>
              <input
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2 text-sm outline-none focus:border-pine-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-700">Gender</label>
              <input
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2 text-sm outline-none focus:border-pine-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-ink-700">Allergies (comma-separated)</label>
              <input
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2 text-sm outline-none focus:border-pine-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-ink-700">Chronic conditions (comma-separated)</label>
              <input
                value={form.chronicConditions}
                onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })}
                className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2 text-sm outline-none focus:border-pine-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-700">Emergency contact</label>
              <input
                value={form.emergencyContact}
                onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2 text-sm outline-none focus:border-pine-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-700">Emergency phone</label>
              <input
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-pine-100 px-3 py-2 text-sm outline-none focus:border-pine-400"
              />
            </div>
            <Button size="sm" disabled={saving} onClick={save} className="sm:col-span-2">
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        )}
      </Card>
      <Card className="flex items-center gap-3 p-4">
        <Bell size={18} className="text-pine-700" />
        <div className="flex-1">
          <p className="text-sm font-medium text-ink-900">Notifications</p>
          <p className="text-xs text-ink-700/60">Appointment reminders, order updates</p>
        </div>
        <Button variant="secondary" size="sm" disabled>Manage</Button>
      </Card>
      <Card className="flex items-center gap-3 p-4">
        <Lock size={18} className="text-pine-700" />
        <div className="flex-1">
          <p className="text-sm font-medium text-ink-900">Privacy & security</p>
          <p className="text-xs text-ink-700/60">Password, data sharing, HIPAA disclosures</p>
        </div>
        <Button variant="secondary" size="sm" disabled>Manage</Button>
      </Card>
    </div>
  );
}
