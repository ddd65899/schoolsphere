import { NextResponse } from "next/server";
import db, { audit } from "@/lib/db";
import { requireRole } from "@/lib/auth";

const no = () => NextResponse.json({ error: "Réservé au proviseur." }, { status: 403 });
const COLS = `id,nom,prenom,name,role,email,telephone,sexe,date_naissance,lieu_naissance,
  matiere,secteur,classe,parent_nom,parent_tel,created_at,status,status_by,status_at`;

export async function GET() {
  if (!(await requireRole("proviseur"))) return no();
  const pending = db.prepare(`SELECT ${COLS} FROM users WHERE status='pending' ORDER BY created_at`).all();
  const done = db.prepare(
    `SELECT ${COLS} FROM users WHERE status='rejected' OR (status='active' AND status_by IS NOT NULL)
     ORDER BY status_at DESC LIMIT 20`).all();
  return NextResponse.json({ pending, done });
}

export async function PATCH(req: Request) {
  const s = await requireRole("proviseur");
  if (!s) return no();
  const { id, decision } = await req.json();
  const u = db.prepare("SELECT * FROM users WHERE id=? AND status='pending'").get(id) as any;
  if (!u) return NextResponse.json({ error: "Compte introuvable ou déjà traité." }, { status: 404 });

  if (decision === "reject") {
    db.prepare("UPDATE users SET status='rejected',status_by=?,status_at=datetime('now') WHERE id=?").run(s.name, id);
    audit(s.name, `Inscription REFUSÉE : ${u.name} (${u.role})`);
    return NextResponse.json({ ok: true });
  }
  if (decision !== "approve") return NextResponse.json({ error: "Décision invalide." }, { status: 400 });

  try {
    db.transaction(() => {
      let studentId: number | null = null;
      if (u.role === "eleve") {                    // le dossier élève n'existe qu'à partir de la validation
        const r = db.prepare(
          "INSERT INTO students(name,classe,sexe,date_naissance,lieu_naissance,parent_nom,parent_tel) VALUES (?,?,?,?,?,?,?)"
        ).run(u.name, u.classe, u.sexe, u.date_naissance, u.lieu_naissance, u.parent_nom, u.parent_tel);
        studentId = Number(r.lastInsertRowid);
        db.prepare("UPDATE students SET matricule=? WHERE id=?")
          .run(`SS-${new Date().getFullYear()}-${String(studentId).padStart(4, "0")}`, studentId);
      }
      db.prepare("UPDATE users SET status='active',status_by=?,status_at=datetime('now'),student_id=? WHERE id=?")
        .run(s.name, studentId, id);
    })();
  } catch (e) {
    console.error("APPROVE ERROR:", e);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
  audit(s.name, `Compte VALIDÉ : ${u.name} (${u.role})`);
  return NextResponse.json({ ok: true });
}