import { NextResponse } from "next/server";
import db, { audit, getConfig } from "@/lib/db";
import { requireRole } from "@/lib/auth";

const no = () => NextResponse.json({ error: "Interdit" }, { status: 403 });

export async function GET() {
  const s = await requireRole("intendante", "proviseur");
  if (!s) return no();
  const rows = db.prepare(`SELECT st.id,st.name,st.classe,p.id payment_id,p.amount,p.receipt
    FROM students st LEFT JOIN payments p ON p.student_id=st.id AND p.cancelled_reason IS NULL
    ORDER BY st.classe,st.name`).all();
  return NextResponse.json({ rows, due: getConfig().due, canEdit: s.role === "intendante" });
}

export async function POST(req: Request) {            // enregistrer un paiement
  const s = await requireRole("intendante");
  if (!s) return no();
  const { studentId } = await req.json();
  const already = db.prepare("SELECT 1 FROM payments WHERE student_id=? AND cancelled_reason IS NULL").get(studentId);
  if (already) return NextResponse.json({ error: "Déjà payé." }, { status: 409 });
  const r = db.prepare("INSERT INTO payments(student_id,amount,paid_on,by_user) VALUES (?,?,date('now'),?)")
    .run(studentId, getConfig().due, s.name);
  const receipt = "REC-" + String(r.lastInsertRowid).padStart(4, "0");
  db.prepare("UPDATE payments SET receipt=? WHERE id=?").run(receipt, r.lastInsertRowid);
  audit(s.name, `Paiement ${receipt} (élève ${studentId})`);
  return NextResponse.json({ ok: true, receipt });
}

export async function PATCH(req: Request) {           // annulation justifiée (jamais de suppression)
  const s = await requireRole("intendante");
  if (!s) return no();
  const { paymentId, reason } = await req.json();
  if (!String(reason ?? "").trim()) return NextResponse.json({ error: "Motif obligatoire." }, { status: 400 });
  db.prepare("UPDATE payments SET cancelled_reason=? WHERE id=?").run(reason.trim(), paymentId);
  audit(s.name, `Paiement ${paymentId} ANNULÉ : ${reason}`);
  return NextResponse.json({ ok: true });
}