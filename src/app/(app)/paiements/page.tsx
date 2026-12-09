"use client";
import { useEffect, useState } from "react";

type Row = { id: number; name: string; classe: string; payment_id: number | null; amount: number | null; receipt: string | null };

export default function Paiements() {
  const [rows, setRows] = useState<Row[]>([]);
  const [due, setDue] = useState(0);
  const [canEdit, setCanEdit] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const d = await (await fetch("/api/payments")).json();
    setRows(d.rows); setDue(d.due); setCanEdit(d.canEdit);
  };
  useEffect(() => { load(); }, []);

  async function toggle(r: Row) {
    const H = { "Content-Type": "application/json" };
    let res: Response;
    if (!r.payment_id) {
      res = await fetch("/api/payments", { method: "POST", headers: H, body: JSON.stringify({ studentId: r.id }) });
    } else {
      const reason = prompt("Motif obligatoire pour annuler ce paiement :");
      if (!reason?.trim()) return;
      res = await fetch("/api/payments", { method: "PATCH", headers: H, body: JSON.stringify({ paymentId: r.payment_id, reason }) });
    }
    const d = await res.json();
    setMsg(res.ok ? (d.receipt ? `Reçu ${d.receipt} généré.` : "Paiement annulé.") : d.error);
    load();
  }

  return (<>
    <h1 className="text-2xl font-bold mb-2">{canEdit ? "Paiements" : "Finances (lecture seule)"}</h1>
    <p className="text-sm text-slate-500 mb-3">Montant actuellement dû : <b>{due.toLocaleString("fr-FR")} FCFA</b></p>
    {msg && <div className="mb-3 p-2 rounded bg-amber-100 text-amber-900 text-sm">{msg}</div>}
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left"><tr><th className="p-3">Payé</th><th className="p-3">Élève</th><th className="p-3">Classe</th><th className="p-3">Reçu</th></tr></thead>
        <tbody>{rows.map(r => (
          <tr key={r.id} className="border-t">
            <td className="p-3"><input type="checkbox" className="w-5 h-5" checked={!!r.payment_id} disabled={!canEdit} onChange={() => toggle(r)} /></td>
            <td className="p-3">{r.name}</td><td className="p-3">{r.classe}</td>
            <td className="p-3">{r.receipt ? `${r.receipt} · ${r.amount?.toLocaleString("fr-FR")} FCFA` : "—"}</td>
          </tr>))}</tbody>
      </table>
    </div>
  </>);
}