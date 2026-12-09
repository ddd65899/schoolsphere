import { NextResponse } from "next/server";
import db, { audit } from "@/lib/db";
import { requireRole } from "@/lib/auth";

const no = () => NextResponse.json({ error: "Interdit" }, { status: 403 });

export async function GET() {                          // portail : absents du jour
  if (!(await requireRole("surveillant", "surveillant_general", "proviseur"))) return no();
  const rows = db.prepare(`SELECT a.id,a.status,s.name,s.classe FROM absences a
    JOIN students s ON s.id=a.student_id WHERE a.day=date('now') ORDER BY s.classe,s.name`).all();
  return NextResponse.json({ rows });
}

export async function POST(req: Request) {            // appel du professeur
  const s = await requireRole("professeur");
  if (!s) return no();
  const { classe, absentIds } = await req.json();
  db.transaction(() => {
    db.prepare("DELETE FROM absences WHERE day=date('now') AND student_id IN (SELECT id FROM students WHERE classe=?)").run(classe);
    const ins = db.prepare("INSERT INTO absences(student_id,day,by_user) SELECT id,date('now'),? FROM students WHERE id=? AND classe=?");
    for (const id of absentIds as number[]) ins.run(s.name, id, classe);
  })();
  audit(s.name, `Appel ${classe} : ${absentIds.length} absent(s)`);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {           // le surveillant refait l'appel
  const s = await requireRole("surveillant", "surveillant_general");
  if (!s) return no();
  const { id, status } = await req.json();
  if (!["retard", "confirme"].includes(status)) return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
  db.prepare("UPDATE absences SET status=? WHERE id=?").run(status, id);
  audit(s.name, `Absence ${id} → ${status}`);
  return NextResponse.json({ ok: true });
}