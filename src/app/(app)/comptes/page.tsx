"use client";
import { useEffect, useState } from "react";
import { ROLE_LABEL as LABEL } from "@/lib/constants";

type A = {
  id: number; name: string; role: string; email: string; telephone: string; sexe: string;
  date_naissance: string; lieu_naissance: string; matiere: string | null; secteur: string | null;
  classe: string | null; parent_nom: string | null; parent_tel: string | null;
  created_at: string; status: string; status_by: string | null; status_at: string | null;
};

export default function Comptes() {
  const [pending, setPending] = useState<A[]>([]);
  const [done, setDone] = useState<A[]>([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/accounts");
    if (!res.ok) { setMsg("Cette page est réservée au proviseur."); return; }
    const d = await res.json();
    setPending(d.pending); setDone(d.done);
  };
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);

  async function decide(a: A, decision: "approve" | "reject") {
    if (decision === "reject" && !confirm(`Refuser l'inscription de ${a.name} ?`)) return;
    const res = await fetch("/api/accounts", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: a.id, decision }),
    });
    const d = await res.json();
    setMsg(res.ok ? (decision === "approve" ? `${a.name} : compte activé.` : `${a.name} : inscription refusée.`) : d.error);
    load();
  }

  return (<>
    <h1 className="text-2xl font-bold mb-3">Comptes à valider</h1>
    {msg && <div className="mb-3 p-2 rounded bg-amber-100 text-amber-900 text-sm">{msg}</div>}

    <div className="space-y-3 mb-8">
      {pending.map(a => (
        <div key={a.id} className="bg-white rounded-xl shadow p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <div className="font-semibold">{a.name}</div>
              <div className="text-sm text-slate-500">{LABEL[a.role]}{a.classe ? ` · ${a.classe}` : ""}{a.matiere ? ` · ${a.matiere}` : ""}{a.secteur ? ` · Secteur ${a.secteur}` : ""}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => decide(a, "approve")} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm">Approuver</button>
              <button onClick={() => decide(a, "reject")} className="border px-4 py-2 rounded hover:bg-slate-100 text-sm">Refuser</button>
            </div>
          </div>
          <div className="text-sm mt-3 grid md:grid-cols-2 gap-x-6 gap-y-1">
            <div>Né(e) le {a.date_naissance} à {a.lieu_naissance}</div>
            <div>Sexe : {a.sexe === "M" ? "Masculin" : "Féminin"}</div>
            <div>E-mail : {a.email}</div>
            <div>Téléphone : {a.telephone}</div>
            {a.role === "eleve" && <div className="md:col-span-2">Parent ou tuteur : {a.parent_nom} · {a.parent_tel}</div>}
            <div className="text-xs text-slate-400 md:col-span-2">Inscrit le {a.created_at}</div>
          </div>
        </div>
      ))}
      {!pending.length && <p className="text-slate-500">Aucun compte en attente.</p>}
    </div>

    <h2 className="font-semibold mb-2">Derniers comptes traités</h2>
    <div className="bg-white rounded-xl shadow divide-y text-sm">
      {done.map(a => (
        <div key={a.id} className="p-3">
          <b>{a.name}</b> ({LABEL[a.role]}) :{" "}
          <span className={a.status === "rejected" ? "text-red-600" : "text-green-700"}>
            {a.status === "rejected" ? "refusé" : "validé"}</span>{" "}
          <span className="text-slate-400">par {a.status_by} le {a.status_at}</span>
        </div>
      ))}
      {!done.length && <div className="p-3 text-slate-400">Aucun compte traité pour l'instant.</div>}
    </div>
  </>);
}