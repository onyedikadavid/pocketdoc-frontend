import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DoctorShell } from "@/components/layout/doctor-shell";
import { DoctorSettingsClient } from "@/components/doctor/settings-client";

export const dynamic = "force-dynamic";

export default async function DoctorSettingsPage() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") redirect("/auth/login");

  const profile = await prisma.doctorProfile.findUnique({ where: { id: session.profileId ?? "" } });
  if (!profile) redirect("/auth/login");

  return (
    <DoctorShell active="Settings" userName={session.name}>
      <h1 className="font-display text-2xl font-medium text-white">Profile & settings</h1>
      <p className="mt-1 text-sm text-white/50">
        Manage your professional details, rate, and verification.
      </p>
      <DoctorSettingsClient
        name={session.name}
        email={session.email}
        profile={{
          specialty: profile.specialty,
          licenseNo: profile.licenseNo,
          licenseDocUrl: profile.licenseDocUrl,
          bio: profile.bio,
          yearsExp: profile.yearsExp,
          consultFee: profile.consultFee,
          available: profile.available,
          verified: profile.verified,
        }}
      />
    </DoctorShell>
  );
}
