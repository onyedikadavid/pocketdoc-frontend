import Link from "next/link";
import { AuthPhotoLayout, AuthInput } from "@/components/auth/auth-photo-layout";
import { Button } from "@/components/ui/button";

const destinations: Record<string, string> = {
  patient: "/patient/onboarding",
  doctor: "/doctor/dashboard",
  pharmacy: "/pharmacy/dashboard",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role = "patient" } = await searchParams;
  const destination = destinations[role] ?? destinations.patient;

  return (
    <AuthPhotoLayout
      title="Sign-UP"
      photoUrl="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=1600&q=80"
      photoAlt="Doctor holding a phone showing a skin scan, family in the background"
    >
      <form action={destination} className="flex flex-col gap-4">
        <AuthInput label="Enter name" name="name" required />
        <AuthInput label="Enter email" type="email" name="email" required />
        <AuthInput label="Enter Password" type="password" name="password" required />
        <AuthInput label="Confirm Password" type="password" name="confirmPassword" required />

        <p className="text-sm font-medium text-white">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-indigo-300 underline underline-offset-2">
            Sign-In
          </Link>
        </p>

        <Button type="submit" size="lg" className="mt-2 bg-[#B9D3F0] text-ink-900 hover:bg-[#a9c7ea]">
          SIGN-UP
        </Button>
      </form>
    </AuthPhotoLayout>
  );
}
