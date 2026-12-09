import Link from "next/link";
import { getSession } from "@/lib/auth";

type F = [string, string, boolean];
const FEATURES: { t: string; items: F[] }[] = [
  { t: "Disponible aujourd'hui", items: [
    ["Inscription sécurisée", "Dossier complet de chaque membre, validé par le proviseur avant l'activation du compte.", true],
    ["Rôles protégés", "Le proviseur et l'intendante sont uniques : personne d'autre ne peut prendre ces profils.", true],
    ["Encaissement et reçus", "L'intendante enregistre chaque paiement et un reçu numéroté est généré. Aucun paiement n'est supprimé.", true],
    ["Appel et absences", "Le professeur fait l'appel, les surveillants du portail sont prévenus aussitôt.", true],
    ["Annuaire confidentiel", "Chacun voit uniquement les contacts que les règles de confidentialité autorisent.", true],
    ["Journal d'audit", "Chaque action sensible est enregistrée avec son auteur et sa date.", true],
  ]},
  { t: "En préparation", items: [
    ["Notes et bulletins", "Saisie par les professeurs, calcul des moyennes et rangs, bulletins PDF par lot.", false],
    ["Annonces, clubs et activités", "Informations officielles et inscriptions aux activités post et périscolaires.", false],
    ["Cours et devoirs en ligne", "Leçons, exercices, rendu et correction à distance.", false],
    ["Messagerie et notifications", "Communication encadrée entre l'administration, les professeurs, les élèves et les parents.", false],
    ["Archives et documents officiels", "Archivage par année scolaire, certificats, attestations et bordereaux.", false],
    ["Espace parents", "Suivi des absences, des notes et des paiements de leur enfant.", false],
  ]},
];
const ROLES: [string, string][] = [
  ["Proviseur(e)", "Vision globale, validation des comptes, suivi des finances et de la vie du lycée."],
  ["Intendant(e)", "Encaissements, reçus, impayés, pénalités et bilans."],
  ["Surveillants", "Appel au portail, retards, confirmation des absences."],
  ["Professeurs", "Appel en classe, cours, exercices, notes."],
  ["Élèves", "Planning, cours, notes, demandes administratives."],
  ["Parents", "Suivi à distance de la scolarité de leur enfant."],
];
const STEPS: [string, string][] = [
  ["Je m'inscris", "Je remplis mon dossier en quelques étapes avec mon profil."],
  ["Le proviseur valide", "Chaque compte est vérifié avant d'être activé."],
  ["J'accède à mon espace", "Je ne vois que ce qui me concerne."],
];

export default async function Home() {
  const s = await getSession();
  return (
    <div className="min-h-screen bg-white text-slate-800 scroll-smooth">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="font-bold text-lg text-indigo-700">SchoolSphere</Link>
          <nav className="hidden md:flex gap-6 text-sm text-slate-600">
            <a href="#fonctions" className="hover:text-indigo-700">Fonctions</a>
            <a href="#profils" className="hover:text-indigo-700">Profils</a>
            <a href="#fonctionnement" className="hover:text-indigo-700">Fonctionnement</a>
            <a href="#securite" className="hover:text-indigo-700">Sécurité</a>
          </nav>
          <div className="flex gap-2">
            {s ? (
              <Link href="/dashboard" className="bg-indigo-600 text-white px-4 py-2 rounded text-sm hover:bg-indigo-700">Mon espace</Link>
            ) : (<>
              <Link href="/login" className="border px-4 py-2 rounded text-sm hover:bg-slate-50">Connexion</Link>
              <Link href="/login" className="bg-indigo-600 text-white px-4 py-2 rounded text-sm hover:bg-indigo-700">Créer un compte</Link>
            </>)}
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-indigo-50 to-white">
        <div className="max-w-4xl mx-auto px-4 py-16 md:py-24 text-center">
          <p className="text-sm font-semibold text-indigo-600 mb-3">Gestion d'établissement scolaire</p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">Toute l'école dans une seule plateforme connectée</h1>
          <p className="mt-5 text-lg text-slate-600">
            Absences, paiements, notes, demandes et communication : chaque acteur du lycée accède uniquement à ce qui le concerne,
            et plus aucune information ne se perd sur le papier.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link href={s ? "/dashboard" : "/login"} className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
              {s ? "Ouvrir mon espace" : "Commencer"}</Link>
            <a href="#fonctions" className="border px-6 py-3 rounded-lg hover:bg-slate-50">Voir les fonctions</a>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-4 text-center">
          {[
            ["Zéro papier perdu", "Tout est archivé numériquement."],
            ["Absences signalées en direct", "Les surveillants sont prévenus dès l'appel."],
            ["Paiements en temps réel", "La situation financière est toujours à jour."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border p-5"><div className="font-semibold">{t}</div><div className="text-sm text-slate-500 mt-1">{d}</div></div>
          ))}
        </div>
      </section>

      <section id="fonctions" className="max-w-6xl mx-auto px-4 py-12 scroll-mt-16">
        <h2 className="text-3xl font-bold mb-2">Les fonctions</h2>
        <p className="text-slate-600 mb-8">Ce qui fonctionne déjà, et ce qui arrive ensuite.</p>
        {FEATURES.map(g => (
          <div key={g.t} className="mb-8">
            <h3 className="text-sm font-semibold text-slate-500 mb-3">{g.t}</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {g.items.map(([t, d, on]) => (
                <div key={t} className={`rounded-xl border p-5 ${on ? "bg-white shadow-sm" : "bg-slate-50 border-dashed"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className={`font-semibold ${on ? "" : "text-slate-500"}`}>{t}</div>
                    <span className={`text-xs rounded-full px-2 py-0.5 whitespace-nowrap ${on ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-600"}`}>
                      {on ? "Disponible" : "Bientôt"}</span>
                  </div>
                  <p className={`text-sm mt-2 ${on ? "text-slate-600" : "text-slate-400"}`}>{d}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section id="profils" className="bg-slate-50 scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold mb-8">Un espace pour chaque profil</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {ROLES.map(([t, d]) => (
              <div key={t} className="bg-white rounded-xl border p-5"><div className="font-semibold">{t}</div><p className="text-sm text-slate-600 mt-1">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="fonctionnement" className="max-w-6xl mx-auto px-4 py-12 scroll-mt-16">
        <h2 className="text-3xl font-bold mb-8">Comment ça marche</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="rounded-xl border p-5">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold mb-3">{i + 1}</div>
              <div className="font-semibold">{t}</div><p className="text-sm text-slate-600 mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="securite" className="bg-slate-900 text-white scroll-mt-16">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold mb-6">Sécurité et confidentialité</h2>
          <div className="grid md:grid-cols-2 gap-x-10 gap-y-3 text-slate-300">
            <p>Mots de passe chiffrés, jamais stockés en clair.</p>
            <p>Accès limité selon le profil : chacun voit seulement ses données.</p>
            <p>Comptes validés par le proviseur avant toute activation.</p>
            <p>Contacts partagés seulement avec l'accord de la personne.</p>
            <p>Protection renforcée des élèves mineurs.</p>
            <p>Journal d'audit de toutes les actions sensibles.</p>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold">Prêt à commencer ?</h2>
        <p className="text-slate-600 mt-3">Crée ton compte ou connecte-toi pour accéder à ton espace.</p>
        <Link href={s ? "/dashboard" : "/login"} className="inline-block mt-6 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
          {s ? "Ouvrir mon espace" : "Se connecter ou s'inscrire"}</Link>
      </section>

      <footer className="border-t">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-slate-500 flex flex-wrap justify-between gap-2">
          <span>SchoolSphere</span><span>Gestion d'établissement scolaire</span>
        </div>
      </footer>
    </div>
  );
}