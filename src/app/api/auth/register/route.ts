import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db, { audit } from "@/lib/db";
import { createSession, Role } from "@/lib/auth";
import { CLASSES, LEVELS, ROLE_LABEL } from "@/lib/constants";

const ROLES = Object.keys(ROLE_LABEL);
const UNIQUE = ["proviseur", "intendante"];          // code d'installation, actifs tout de suite
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });
const clean = (v: unknown) => String(v ?? "").trim();
const phone = (v: string) => v.replace(/[\s.-]/g, "");
const phoneOk = (v: string) => /^(\+?237)?6\d{8}$/.test(phone(v));
const age = (d: string) => {
  const b = new Date(d), n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--;
  return a;
};

export async function POST(req: Request) {
  const b = await req.json();
  const role = clean(b.role);
  const nom = clean(b.nom).toUpperCase();
  const prenom = clean(b.prenom);
  const sexe = clean(b.sexe);
  const dn = clean(b.dateNaissance);
  const ln = clean(b.lieuNaissance);
  const email = clean(b.email).toLowerCase();
  const tel = phone(clean(b.telephone));
  const password = String(b.password ?? "");
  const code = clean(b.code);

  if (!ROLES.includes(role)) return err("Profil invalide.");
  if (nom.length < 2 || prenom.length < 2) return err("Nom et prénom obligatoires.");
  if (!["M", "F"].includes(sexe)) return err("Sexe obligatoire.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dn) || Number.isNaN(new Date(dn).getTime())) return err("Date de naissance invalide.");
  const a = age(dn);
  if (role === "eleve" ? a < 8 || a > 35 : a < 18 || a > 80) return err("Date de naissance incohérente pour ce profil.");
  if (ln.length < 2) return err("Lieu de naissance obligatoire.");
  if (!/^\S+@\S+\.\S+$/.test(email)) return err("Adresse e-mail invalide.");
  if (!phoneOk(tel)) return err("Numéro de téléphone invalide.");
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
    return err("Mot de passe : 8 caractères minimum, avec au moins une lettre et un chiffre.");

  const expected = UNIQUE.includes(role) ? process.env.SETUP_CODE : process.env.STAFF_CODE;
  if (role !== "eleve" && (!expected || code !== expected)) return err("Code d'activation incorrect.", 403);

  let classe = "", parentNom = "", parentTel = "", matiere = "", secteur = "";
  if (role === "eleve") {
    classe = clean(b.classe); parentNom = clean(b.parentNom); parentTel = phone(clean(b.parentTel));
    if (!CLASSES.includes(classe)) return err("Classe invalide.");
    if (parentNom.length < 2 || !phoneOk(parentTel)) return err("Nom et téléphone du parent ou tuteur obligatoires.");
  }
  if (role === "professeur") { matiere = clean(b.matiere); if (!matiere) return err("Matière obligatoire."); }
  if (role === "surveillant") { secteur = clean(b.secteur); if (!secteur) return err("Secteur obligatoire."); }
  if (role === "censeur") { secteur = clean(b.niveau); if (!LEVELS.includes(secteur)) return err("Niveau du censeur invalide."); }

  const status = UNIQUE.includes(role) ? "active" : "pending";
  const display = `${prenom} ${nom}`;
  const hash = await bcrypt.hash(password, 10);

  try {
    const r = db.prepare(
      `INSERT INTO users(nom,prenom,name,role,email,telephone,sexe,date_naissance,lieu_naissance,matiere,secteur,pw_hash,status,classe,parent_nom,parent_tel)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).run(nom, prenom, display, role, email, tel, sexe, dn, ln, matiere || null, secteur || null, hash,
      status, classe || null, parentNom || null, parentTel || null);

    audit(display, status === "pending" ? `Inscription en attente de validation (${role})` : `Inscription (${role})`);
    if (status === "pending") return NextResponse.json({ ok: true, pending: true });

    await createSession({ id: Number(r.lastInsertRowid), name: display, role: role as Role });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const m = String(e.message);
    if (m.includes("users.role")) return err(`Le profil « ${ROLE_LABEL[role]} » est déjà pris. Personne d'autre ne peut s'inscrire avec ce rôle.`, 409);
    if (m.includes("users.email")) return err("Cette adresse e-mail est déjà utilisée.", 409);
    console.error("REGISTER ERROR:", e);
    return err("Erreur serveur.", 500);
  }
}