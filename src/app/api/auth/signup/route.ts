import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/session";

const roleMap: Record<string, "PATIENT" | "DOCTOR" | "PHARMACY"> = {
  patient: "PATIENT",
  doctor: "DOCTOR",
  pharmacy: "PHARMACY",
};

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, confirmPassword, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const userRole = roleMap[role] ?? "PATIENT";
    const passwordHash = hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: userRole,
        ...(userRole === "PATIENT" && { patientProfile: { create: {} } }),
        ...(userRole === "DOCTOR" && {
          doctorProfile: {
            create: { specialty: "General Practitioner", licenseNo: "PENDING-VERIFICATION" },
          },
        }),
        ...(userRole === "PHARMACY" && {
          pharmacyProfile: { create: { storeName: name, address: "", licenseNo: "PENDING-VERIFICATION" } },
        }),
      },
      include: { patientProfile: true, doctorProfile: true, pharmacyProfile: true },
    });

    const profileId =
      user.patientProfile?.id ?? user.doctorProfile?.id ?? user.pharmacyProfile?.id ?? null;

    const token = await createSessionToken({
      userId: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      profileId,
    });

    const res = NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Signup failed." }, { status: 500 });
  }
}
