import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db, { audit } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const u = db.prepare("SELECT * FROM users WHERE email=?").get(String(email ?? "").trim().toLowerCase()) as any;
  if (!u || !(await bcrypt.compare(String(password ?? ""), u.pw_hash)))
    return NextResponse.json({ error: "E-mail ou mot de passe incorrect." }, { status: 401 });
  if (u.status === "pending")
    return NextResponse.json({ error: "Ton compte est en attente de validation par le proviseur." }, { status: 403 });
  if (u.status === "rejected")
    return NextResponse.json({ error: "Ton inscription a été refusée. Contacte l'administration." }, { status: 403 });
  await createSession({ id: u.id, name: u.name, role: u.role });
  audit(u.name, "Connexion");
  return NextResponse.json({ ok: true });
}