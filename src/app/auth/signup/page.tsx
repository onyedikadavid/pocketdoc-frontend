"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthPhotoLayout, AuthInput } from "@/components/auth/auth-photo-layout";
import { Button } from "@/components/ui/button";

const roleHome: Record<string, string> = {
  PATIENT: "/patient/onboarding",
  DOCTOR: "/doctor/dashboard",
  PHARMACY: "/pharmacy/dashboard",
};

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") ?? "patient";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Signup failed.");
        return;
      }
      router.push(roleHome[data.user.role] ?? "/patient/onboarding");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPhotoLayout
      title="Sign-UP"
      photoUrl="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=1600&q=80"
      photoAlt="Doctor holding a phone showing a skin scan, family in the background"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput label="Enter name" value={name} onChange={(e) => setName(e.target.value)} required />
        <AuthInput label="Enter email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <AuthInput label="Enter Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <AuthInput label="Confirm Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

        {error && <p className="text-sm font-medium text-coral-300">{error}</p>}

        <p className="text-sm font-medium text-white">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-indigo-300 underline underline-offset-2">
            Sign-In
          </Link>
        </p>

        <Button type="submit" size="lg" disabled={loading} className="mt-2 bg-[#B9D3F0] text-ink-900 hover:bg-[#a9c7ea]">
          {loading ? "Creating account..." : "SIGN-UP"}
        </Button>
      </form>
    </AuthPhotoLayout>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
