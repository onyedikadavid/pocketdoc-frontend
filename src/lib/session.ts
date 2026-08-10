// Edge-safe session token (signed, not encrypted) — used by middleware (Edge runtime)
// and by lib/auth.ts (Node runtime). Uses Web Crypto so it works in both.

const SESSION_COOKIE_NAME = "pocketdoc_session";
const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret-change-me";

export interface SessionPayload {
  userId: string;
  role: "PATIENT" | "DOCTOR" | "PHARMACY" | "ADMIN";
  name: string;
  email: string;
  profileId: string | null; // PatientProfile / DoctorProfile / PharmacyProfile id
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const normalized = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function getKey() {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  const key = await getKey();
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sigBytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
  return `${body}.${toBase64Url(sigBytes)}`;
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const key = await getKey();
    const valid = await crypto.subtle.verify("HMAC", key, fromBase64Url(sig), new TextEncoder().encode(body));
    if (!valid) return null;
    return JSON.parse(new TextDecoder().decode(fromBase64Url(body)));
  } catch {
    return null;
  }
}

export { SESSION_COOKIE_NAME };
