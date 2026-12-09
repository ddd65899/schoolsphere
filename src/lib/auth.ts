import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type Role = "proviseur" | "intendante" | "secretaire" | "informatique" | "censeur" | "surveillant_general" | "professeur" | "surveillant" | "eleve";
export type Session = { id: number; name: string; role: Role };
const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function createSession(s: Session) {
  const token = await new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("8h").sign(secret);
  (await cookies()).set("ss", token, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.COOKIE_SECURE === "true" });
}
export async function getSession(): Promise<Session | null> {
  const t = (await cookies()).get("ss")?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, secret)).payload as unknown as Session; } catch { return null; }
}
export async function requireRole(...roles: Role[]) {
  const s = await getSession();
  return s && roles.includes(s.role) ? s : null;
}