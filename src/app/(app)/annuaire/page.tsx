"use client";
import { useEffect, useState } from "react";
import { ROLE_LABEL as LABEL } from "@/lib/constants";

type C = {
  id: number; name: string; role: string; matiere: string | null; secteur: string | null;
  classe: string | null; email: string | null; telephone: string | null;
};

export default function Annuaire() {
  const [rows, setRows] = useState<C[]>([]);
  const [share, setShare] = useState(false);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");

  const load = async () => {
    const d = await (await fetch("/api/contacts")).json();
    setRows(d.rows ?? []);
    setShare(!!d.share);
  };
  useEffect(() => { load(); }, []);

  async function toggle() {
    const v = !share;
    setShare(v);
    await fetch("/api/contacts", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ share: v }),
    });
  }

  const shown = rows.filter(c =>
    (!role || c.role === role) &&
    `${c.name} ${c.matiere ?? ""} ${c.secteur ?? ""} ${c.classe ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  return (<>
    <h1 className="text-2xl font-bold mb-3">Annuaire</h1>

    <label className="flex items-center gap-2 bg-white rounded-xl shadow p-3 mb-4 text-sm">
      <input type="checkbox" className="w-5 h-5" checked={share} onChange={toggle} />
      <span>Partager mon téléphone et mon e-mail avec les autres membres autorisés</span>
    </label>

    <div className="flex flex-wrap gap-2 mb-4">
      <input className="border rounded px-3 py-2 flex-1 min-w-[200px]" placeholder="Rechercher un nom, une matière, une classe…"
        value={q} onChange={e => setQ(e.target.value)} />
      <select className="border rounded px-3 py-2" value={role} onChange={e => setRole(e.target.value)}>
        <option value="">Tous les profils</option>
        {Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>

    <div className="grid md:grid-cols-2 gap-3">
      {shown.map(c => (
        <div key={c.id} className="bg-white rounded-xl shadow p-4">
          <div className="font-semibold">{c.name}</div>
          <div className="text-sm text-slate-500">
            {LABEL[c.role]}{c.matiere ? ` · ${c.matiere}` : ""}{c.secteur ? ` · ${c.role === "censeur" ? "Niveau" : "Secteur"} ${c.secteur}` : ""}{c.classe ? ` · ${c.classe}` : ""}
          </div>
          {c.telephone || c.email ? (
            <div className="flex flex-wrap gap-2 mt-3">
              {c.telephone && <a className="border px-3 py-1 rounded text-sm hover:bg-slate-100" href={`tel:${c.telephone}`}>Appeler {c.telephone}</a>}
              {c.email && <a className="border px-3 py-1 rounded text-sm hover:bg-slate-100" href={`mailto:${c.email}`}>{c.email}</a>}
            </div>
          ) : (
            <div className="text-xs text-slate-400 mt-3">Contact non partagé</div>
          )}
        </div>
      ))}
      {!shown.length && <p className="text-slate-500">Aucune personne à afficher.</p>}
    </div>
  </>);
}
