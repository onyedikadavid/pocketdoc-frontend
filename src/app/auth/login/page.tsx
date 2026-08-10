"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthPhotoLayout, AuthInput } from "@/components/auth/auth-photo-layout";
import { Button } from "@/components/ui/button";

const roleHome: Record<string, string> = {
  PATIENT: "/patient/dashboard",
  DOCTOR: "/doctor/dashboard",
  PHARMACY: "/pharmacy/dashboard",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed.");
        return;
      }
      router.push(roleHome[data.user.role] ?? "/patient/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPhotoLayout
      title="Sign-IN"
      photoUrl="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=1600&q=80"
      photoAlt="Woman checking a skin scan result on her phone"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput label="Enter email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <AuthInput label="Enter Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        {error && <p className="text-sm font-medium text-coral-300">{error}</p>}

        <p className="text-sm font-medium text-white">
          Don&apos;t have an account?{" "}
          <Link href="/auth/role" className="text-indigo-300 underline underline-offset-2">
            Sign-UP
          </Link>
        </p>

        <Button type="submit" size="lg" disabled={loading} className="mt-2 bg-[#B9D3F0] text-ink-900 hover:bg-[#a9c7ea]">
          {loading ? "Signing in..." : "SIGN-IN"}
        </Button>
      </form>
    </AuthPhotoLayout>
  );
}
