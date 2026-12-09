import { NextResponse } from "next/server";
import db, { audit } from "@/lib/db";
import { getSession } from "@/lib/auth";

type Row = {
  id: number; name: string; role: string; email: string; telephone: string;
  matiere: string | null; secteur: string | null; contact_public: number; classe: string | null;
};

export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Non connecté" }, { status: 401 });

  const all = db.prepare(`SELECT u.id,u.name,u.role,u.email,u.telephone,u.matiere,u.secteur,u.contact_public,st.classe
    FROM users u LEFT JOIN students st ON st.id=u.student_id WHERE u.status='active'
    ORDER BY u.role,u.name`).all() as Row[];
  const me = all.find(r => r.id === s.id);

  let list = all.filter(r => r.id !== s.id);
  if (s.role === "eleve") {                       // un élève voit le personnel et ses camarades de classe
    list = list.filter(r => r.role !== "eleve" || (me?.classe && r.classe === me.classe));
  }

  const SEE_STUDENTS = ["proviseur", "surveillant", "surveillant_general"];
  let revealed = 0;
  const rows = list.map(r => {
    const isStudent = r.role === "eleve";
    const show =
      s.role === "proviseur" ||
      (isStudent && SEE_STUDENTS.includes(s.role)) ||
      (!isStudent && r.contact_public === 1);
    if (show) revealed++;
    return {
      id: r.id, name: r.name, role: r.role, matiere: r.matiere, secteur: r.secteur, classe: r.classe,
      email: show ? r.email : null, telephone: show ? r.telephone : null,
    };
  });

  if (revealed > 0 && SEE_STUDENTS.includes(s.role))
    audit(s.name, `Consultation de l'annuaire (${revealed} contacts visibles)`);

  return NextResponse.json({ rows, share: me?.contact_public === 1 });
}

export async function PATCH(req: Request) {       // activer ou couper le partage de son propre contact
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const { share } = await req.json();
  db.prepare("UPDATE users SET contact_public=? WHERE id=?").run(share ? 1 : 0, s.id);
  audit(s.name, share ? "Partage de son contact activé" : "Partage de son contact désactivé");
  return NextResponse.json({ ok: true });
}
