"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES, LEVELS } from "@/lib/constants";

const ROLES = [
  { v: "proviseur", l: "Proviseur(e)", d: "Direction, accès à tout" },
  { v: "intendante", l: "Intendant(e)", d: "Finances et paiements" },
  { v: "secretaire", l: "Secrétaire", d: "Accueil, courrier, documents" },
  { v: "informatique", l: "Cellule informatique", d: "Épreuves, bulletins, système" },
  { v: "censeur", l: "Censeur", d: "Discipline et examens officiels" },
  { v: "surveillant_general", l: "Surveillant général", d: "Coordination des surveillants" },
  { v: "surveillant", l: "Surveillant", d: "Portail et discipline du secteur" },
  { v: "professeur", l: "Professeur", d: "Appel, cours, notes" },
  { v: "eleve", l: "Élève", d: "Cours, notes, demandes" },
];
const STEPS = ["Profil", "Identité", "Contact", "Informations", "Sécurité"];
const empty = {
  role: "", nom: "", prenom: "", sexe: "", dateNaissance: "", lieuNaissance: "",
  email: "", telephone: "", classe: "", parentNom: "", parentTel: "",
  matiere: "", secteur: "", niveau: "", code: "", password: "", password2: "",
};
const tel = (s: string) => /^(\+?237)?6\d{8}$/.test(s.replace(/[\s.-]/g, ""));
const inp = "w-full border rounded px-3 py-2";
const lab = "block text-sm text-slate-600 mb-1";

export default function Login() {
  const r = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [step, setStep] = useState(0);
  const [f, setF] = useState(empty);
  const [lg, setLg] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof empty, v: string) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("error");
    if (e) setErr(e);
  }, []);

  function check(): string {
    if (step === 0 && !f.role) return "Choisis ton profil.";
    if (step === 1) {
      if (f.nom.trim().length < 2 || f.prenom.trim().length < 2) return "Nom et prénom obligatoires.";
      if (!f.sexe) return "Choisis le sexe.";
      if (!f.dateNaissance) return "Date de naissance obligatoire.";
      if (f.lieuNaissance.trim().length < 2) return "Lieu de naissance obligatoire.";
    }
    if (step === 2) {
      if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return "Adresse e-mail invalide.";
      if (!tel(f.telephone)) return "Téléphone invalide (exemple : 6XX XXX XXX).";
    }
    if (step === 3) {
      if (f.role === "eleve") {
        if (!f.classe) return "Choisis ta classe.";
        if (f.parentNom.trim().length < 2) return "Nom du parent ou tuteur obligatoire.";
        if (!tel(f.parentTel)) return "Téléphone du parent invalide.";
      }
      if (f.role === "professeur" && !f.matiere.trim()) return "Indique ta matière.";
      if (f.role === "surveillant" && !f.secteur.trim()) return "Indique ton secteur.";
      if (f.role === "censeur" && !f.niveau) return "Choisis ton niveau.";
      if (f.role !== "eleve" && !f.code.trim()) return "Le code d'activation est obligatoire.";
    }
    if (step === 4) {
      if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password))
        return "Mot de passe : 8 caractères minimum, avec une lettre et un chiffre.";
      if (f.password !== f.password2) return "Les deux mots de passe sont différents.";
    }
    return "";
  }

  async function registerNext(e: React.FormEvent) {
    e.preventDefault();
    const m = check();
    if (m) return setErr(m);
    setErr("");
    if (step < 4) return setStep(step + 1);
    setBusy(true);
    const { password2, ...body } = f;
    const res = await fetch("/api/auth/register", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(d.error);
    if (d.pending) { setF(empty); setStep(0); setDone(true); return; }
    r.push("/dashboard"); r.refresh();
  }

  async function doLogin(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const res = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lg),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(d.error);
    r.push("/dashboard"); r.refresh();
  }

  const roleLabel = ROLES.find(x => x.v === f.role)?.l ?? "";
  const today = new Date().toISOString().slice(0, 10);
  const unique = ["proviseur", "intendante"].includes(f.role);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-6 rounded-xl shadow w-full max-w-md space-y-4">
        <a href="/" className="block text-sm text-slate-500 hover:text-indigo-700">&larr; Retour à l'accueil</a>
        <h1 className="text-2xl font-bold text-center">SchoolSphere</h1>
        <div className="flex gap-2">
          {(["login", "register"] as const).map(m => (
            <button type="button" key={m} onClick={() => { setMode(m); setErr(""); setStep(0); setDone(false); }}
              className={`flex-1 py-2 rounded ${mode === m ? "bg-indigo-600 text-white" : "border"}`}>
              {m === "login" ? "Connexion" : "Inscription"}
            </button>
          ))}
        </div>
        {err && <div className="p-2 rounded bg-red-100 text-red-800 text-sm">{err}</div>}

        {mode === "login" && (
          <form onSubmit={doLogin} className="space-y-3">
            <div><label className={lab}>Adresse e-mail</label>
              <input className={inp} type="email" required value={lg.email} onChange={e => setLg({ ...lg, email: e.target.value })} /></div>
            <div><label className={lab}>Mot de passe</label>
              <input className={inp} type="password" required value={lg.password} onChange={e => setLg({ ...lg, password: e.target.value })} /></div>
            <button disabled={busy} className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
              {busy ? "Connexion…" : "Se connecter"}</button>
            <div className="text-center text-xs text-slate-400">ou</div>
            <a href="/api/auth/google" className="block w-full text-center border py-2 rounded hover:bg-slate-50">
              Continuer avec Google</a>
          </form>
        )}

        {mode === "register" && done && (
          <div className="space-y-3 text-center">
            <div className="p-3 rounded bg-green-100 text-green-900 text-sm">
              Inscription enregistrée. Ton compte doit être validé par le proviseur avant que tu puisses te connecter.
            </div>
            <button type="button" onClick={() => { setDone(false); setMode("login"); }}
              className="w-full border py-2 rounded hover:bg-slate-50">Aller à la connexion</button>
          </div>
        )}

        {mode === "register" && !done && (
          <form onSubmit={registerNext} className="space-y-3">
            <div>
              <div className="text-xs text-slate-500 mb-1">Étape {step + 1} sur 5 : {STEPS[step]}</div>
              <div className="h-2 bg-slate-200 rounded"><div className="h-2 bg-indigo-600 rounded" style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
            </div>

            {step === 0 && (
              <div className="space-y-2">
                <div className="text-sm text-slate-600">Quel est ton profil ?</div>
                {ROLES.map(x => (
                  <button type="button" key={x.v} onClick={() => set("role", x.v)}
                    className={`w-full text-left p-3 rounded border ${f.role === x.v ? "border-indigo-600 bg-indigo-50" : ""}`}>
                    <div className="font-semibold">{x.l}</div><div className="text-xs text-slate-500">{x.d}</div>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (<>
              <div><label className={lab}>Nom</label><input className={inp} value={f.nom} onChange={e => set("nom", e.target.value)} /></div>
              <div><label className={lab}>Prénom</label><input className={inp} value={f.prenom} onChange={e => set("prenom", e.target.value)} /></div>
              <div><label className={lab}>Sexe</label>
                <select className={inp} value={f.sexe} onChange={e => set("sexe", e.target.value)}>
                  <option value="">Choisir</option><option value="M">Masculin</option><option value="F">Féminin</option></select></div>
              <div><label className={lab}>Date de naissance</label>
                <input className={inp} type="date" max={today} value={f.dateNaissance} onChange={e => set("dateNaissance", e.target.value)} /></div>
              <div><label className={lab}>Lieu de naissance</label>
                <input className={inp} value={f.lieuNaissance} onChange={e => set("lieuNaissance", e.target.value)} /></div>
            </>)}

            {step === 2 && (<>
              <div><label className={lab}>Adresse e-mail (utilisée aussi pour Google)</label>
                <input className={inp} type="email" value={f.email} onChange={e => set("email", e.target.value)} /></div>
              <div><label className={lab}>Téléphone</label>
                <input className={inp} type="tel" placeholder="6XX XXX XXX" value={f.telephone} onChange={e => set("telephone", e.target.value)} /></div>
            </>)}

            {step === 3 && (<>
              {f.role === "eleve" && (<>
                <div><label className={lab}>Classe</label>
                  <select className={inp} value={f.classe} onChange={e => set("classe", e.target.value)}>
                    <option value="">Choisir</option>{CLASSES.map(c => <option key={c}>{c}</option>)}</select></div>
                <div><label className={lab}>Nom du parent ou tuteur</label>
                  <input className={inp} value={f.parentNom} onChange={e => set("parentNom", e.target.value)} /></div>
                <div><label className={lab}>Téléphone du parent ou tuteur</label>
                  <input className={inp} type="tel" value={f.parentTel} onChange={e => set("parentTel", e.target.value)} /></div>
              </>)}
              {f.role === "professeur" && (
                <div><label className={lab}>Matière enseignée</label>
                  <input className={inp} value={f.matiere} onChange={e => set("matiere", e.target.value)} /></div>)}
              {f.role === "surveillant" && (
                <div><label className={lab}>Secteur surveillé</label>
                  <input className={inp} value={f.secteur} onChange={e => set("secteur", e.target.value)} /></div>)}
              {f.role === "censeur" && (
                <div><label className={lab}>Niveau dont tu es responsable</label>
                  <select className={inp} value={f.niveau} onChange={e => set("niveau", e.target.value)}>
                    <option value="">Choisir</option>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></div>)}
              {f.role !== "eleve" && (
                <div><label className={lab}>{unique ? "Code d'installation" : "Code d'activation du personnel"}</label>
                  <input className={inp} type="password" value={f.code} onChange={e => set("code", e.target.value)} />
                  <p className="text-xs text-slate-500 mt-1">Ce code t'est remis par l'administration du lycée.</p></div>)}
            </>)}

            {step === 4 && (<>
              <div className="text-sm bg-slate-50 rounded p-3 space-y-1">
                <div><b>{f.prenom} {f.nom.toUpperCase()}</b> · {roleLabel}</div>
                <div>Né(e) le {f.dateNaissance} à {f.lieuNaissance}</div>
                <div>{f.email} · {f.telephone}</div>
                {f.role === "eleve" && <div>Classe : {f.classe} · Parent : {f.parentNom}</div>}
                {f.role === "censeur" && <div>Niveau : {f.niveau}</div>}
              </div>
              <div><label className={lab}>Mot de passe</label>
                <input className={inp} type="password" value={f.password} onChange={e => set("password", e.target.value)} />
                <p className="text-xs text-slate-500 mt-1">8 caractères minimum, avec au moins une lettre et un chiffre.</p></div>
              <div><label className={lab}>Confirmer le mot de passe</label>
                <input className={inp} type="password" value={f.password2} onChange={e => set("password2", e.target.value)} /></div>
            </>)}

            <div className="flex gap-2">
              {step > 0 && <button type="button" onClick={() => { setErr(""); setStep(step - 1); }} className="border px-4 py-2 rounded">Retour</button>}
              <button disabled={busy} className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
                {step < 4 ? "Suivant" : busy ? "Création…" : "Créer mon compte"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}