"use client";
import { useEffect, useState } from "react";

type St = { id: number; name: string; classe: string };

export default function Appel() {
  const [all, setAll] = useState<St[]>([]);
  const [cls, setCls] = useState("");
  const [absent, setAbsent] = useState<number[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => { fetch("/api/students").then(r => r.json()).then(d => { setAll(d.rows); setCls(d.rows[0]?.classe ?? ""); }); }, []);
  const classes = [...new Set(all.map(s => s.classe))];
  const list = all.filter(s => s.classe === cls);
  const toggle = (id: number) => setAbsent(a => a.includes(id) ? a.filter(x => x !== id) : [...a, id]);

  async function send() {
    const res = await fetch("/api/absences", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classe: cls, absentIds: absent }) });
    setMsg(res.ok ? `Appel envoyé : ${absent.length} absent(s) transmis aux surveillants.` : "Erreur.");
    setAbsent([]);
  }

  return (<>
    <h1 className="text-2xl font-bold mb-3">Appel</h1>
    <select className="border rounded px-3 py-2 mb-3" value={cls} onChange={e => { setCls(e.target.value); setAbsent([]); }}>
      {classes.map(c => <option key={c}>{c}</option>)}</select>
    {msg && <div className="mb-3 p-2 rounded bg-green-100 text-green-900 text-sm">{msg}</div>}
    <div className="grid md:grid-cols-2 gap-2 mb-4">
      {list.map(s => (
        <button key={s.id} onClick={() => toggle(s.id)}
          className={`text-left p-3 rounded border ${absent.includes(s.id) ? "bg-red-100 border-red-400" : "bg-white"}`}>
          {s.name} — <b>{absent.includes(s.id) ? "Absent" : "Présent"}</b></button>))}
    </div>
    <button onClick={send} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Envoyer l'appel</button>
  </>);
}