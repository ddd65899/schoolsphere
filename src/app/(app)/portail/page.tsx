"use client";
import { useEffect, useState } from "react";

type Ab = { id: number; status: string; name: string; classe: string };
const LABEL: Record<string, string> = { signale: "À vérifier", retard: "Retardataire (en classe)", confirme: "Absent toute la journée" };

export default function Portail() {
  const [rows, setRows] = useState<Ab[]>([]);
  const [canAct, setCanAct] = useState(true);
  const load = async () => { const d = await (await fetch("/api/absences")).json(); setRows(d.rows ?? []); };
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);  // rafraîchit tout seul

  async function set(id: number, status: string) {
    const res = await fetch("/api/absences", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (res.status === 403) setCanAct(false);
    load();
  }

  return (<>
    <h1 className="text-2xl font-bold mb-2">Absences du jour</h1>
    <p className="text-sm text-slate-500 mb-3">Un élève encore absent à l'appel du surveillant est absent pour toute la journée.</p>
    <div className="bg-white rounded-xl shadow overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left"><tr><th className="p-3">Élève</th><th className="p-3">Classe</th><th className="p-3">Statut</th><th className="p-3">Action</th></tr></thead>
        <tbody>
          {rows.map(a => (
            <tr key={a.id} className="border-t"><td className="p-3">{a.name}</td><td className="p-3">{a.classe}</td><td className="p-3">{LABEL[a.status]}</td>
              <td className="p-3 space-x-2">{canAct && <>
                <button className="border px-3 py-1 rounded hover:bg-slate-100" onClick={() => set(a.id, "retard")}>Présent (retard)</button>
                <button className="border px-3 py-1 rounded hover:bg-slate-100" onClick={() => set(a.id, "confirme")}>Confirmer absent</button></>}</td></tr>))}
          {!rows.length && <tr><td className="p-3 text-slate-400" colSpan={4}>Aucun absent signalé.</td></tr>}
        </tbody>
      </table>
    </div>
  </>);
}