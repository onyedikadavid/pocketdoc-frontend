import Link from "next/link";
import { AuthPhotoLayout, AuthInput } from "@/components/auth/auth-photo-layout";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <AuthPhotoLayout
      title="Sign-IN"
      photoUrl="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=1600&q=80"
      photoAlt="Woman checking a skin scan result on her phone"
    >
      <form action="/patient/dashboard" className="flex flex-col gap-4">
        <AuthInput label="Enter email" type="email" name="email" required />
        <AuthInput label="Enter Password" type="password" name="password" required />

        <p className="text-sm font-medium text-white">
          Don&apos;t have an account?{" "}
          <Link href="/auth/role" className="text-indigo-300 underline underline-offset-2">
            Sign-UP
          </Link>
        </p>

        <Button type="submit" size="lg" className="mt-2 bg-[#B9D3F0] text-ink-900 hover:bg-[#a9c7ea]">
          SIGN-IN
        </Button>
      </form>
    </AuthPhotoLayout>
  );
}
