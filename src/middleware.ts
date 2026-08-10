import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

const roleHome: Record<string, string> = {
  PATIENT: "/patient/dashboard",
  DOCTOR: "/doctor/dashboard",
  PHARMACY: "/pharmacy/dashboard",
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = ["/patient", "/doctor", "/pharmacy"].some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  const inRightPortal =
    (pathname.startsWith("/patient") && session.role === "PATIENT") ||
    (pathname.startsWith("/doctor") && session.role === "DOCTOR") ||
    (pathname.startsWith("/pharmacy") && session.role === "PHARMACY");

  if (!inRightPortal) {
    const url = req.nextUrl.clone();
    url.pathname = roleHome[session.role] ?? "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/patient/:path*", "/doctor/:path*", "/pharmacy/:path*"],
};
