import { NextRequest, NextResponse } from "next/server";
import db, { audit } from "@/lib/db";
import { createSession, Role } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const app = process.env.APP_URL ?? "http://localhost:3000";
  const fail = (m: string) => NextResponse.redirect(new URL("/login?error=" + encodeURIComponent(m), app));
  const p = req.nextUrl.searchParams;
  const code = p.get("code"), state = p.get("state");
  if (!code || !state || state !== req.cookies.get("g_state")?.value) return fail("Connexion Google refusée ou expirée.");

  const t = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${app}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  if (!t.ok) return fail("Google n'a pas validé la connexion.");
  const { access_token } = await t.json();
  const info = await (await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  })).json();
  if (!info.email || !info.email_verified) return fail("Adresse e-mail Google non vérifiée.");

  const u = db.prepare("SELECT id,name,role,status FROM users WHERE email=?").get(String(info.email).toLowerCase()) as
    | { id: number; name: string; role: Role; status: string } | undefined;
  if (!u) return fail("Aucun compte SchoolSphere avec cet e-mail Google. Inscris-toi d'abord avec le formulaire, avec la même adresse.");

  if (u.status === "pending") return fail("Ton compte est en attente de validation par le proviseur.");
  if (u.status === "rejected") return fail("Ton inscription a été refusée. Contacte l'administration.");
  await createSession({ id: u.id, name: u.name, role: u.role });
  audit(u.name, "Connexion (Google)");
  const res = NextResponse.redirect(new URL("/dashboard", app));
  res.cookies.delete("g_state");
  return res;
}