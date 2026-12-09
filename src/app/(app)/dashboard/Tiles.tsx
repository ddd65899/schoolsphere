import Link from "next/link";
import db from "@/lib/db";

type Item = [string, string | null];
type Group = { t: string; items: Item[] };

const COMMON: Group = {
  t: "Communication",
  items: [["Annuaire", "/annuaire"], ["Annonces", null], ["Messagerie", null]],
};

const TILES: Record<string, Group[]> = {
  proviseur: [
    { t: "Comptes et personnel", items: [["Comptes à valider", "/comptes"], ["Annuaire", "/annuaire"], ["Plannings des professeurs", null], ["Transfert du poste", null]] },
    { t: "Finances", items: [["Encaissements et reçus", "/paiements"], ["Impayés par classe", null], ["Fiches de paie", null], ["Bilan financier", null]] },
    { t: "Vie scolaire", items: [["Absences du jour", "/portail"], ["Sanctions et discipline", null], ["Plannings des élèves", null], ["Dossiers d'examens", null]] },
    { t: "Pédagogie", items: [["Notes et bulletins", null], ["Résultats par classe", null], ["Année scolaire et classes", null]] },
    { t: "Communication", items: [["Annonces", null], ["Clubs et activités", null], ["Demandes administratives", null], ["Messagerie", null]] },
    { t: "Archives et documents", items: [["Archives", null], ["Documents officiels", null], ["Rapports PDF", null]] },
  ],
  intendante: [
    { t: "Encaissement", items: [["Encaissements et reçus", "/paiements"], ["Impayés par classe", null], ["Frais, tranches et pénalités", null], ["Bourses et exonérations", null]] },
    { t: "Comptabilité", items: [["Dépenses et caisse", null], ["Fiches de paie", null], ["Bilan financier", null], ["Inventaire du matériel", null]] },
    COMMON,
  ],
  secretaire: [
    { t: "Accueil et inscriptions", items: [["Admission et réinscription", null], ["Dossiers des élèves", null], ["Cartes d'élève", null]] },
    { t: "Courrier et documents", items: [["Lettres et convocations", null], ["Registre du courrier", null], ["Rapports", null], ["Impressions", null]] },
    { t: "Demandes", items: [["Demandes des élèves", null], ["Documents officiels", null]] },
    COMMON,
  ],
  informatique: [
    { t: "Examens", items: [["Création des épreuves", null], ["Banque de sujets", null], ["Impression des épreuves", null]] },
    { t: "Notes et bulletins", items: [["Saisie et calcul des notes", null], ["Bulletins par lot", null], ["Palmarès", null]] },
    { t: "Système", items: [["Comptes et mots de passe", null], ["Sauvegardes", null], ["Supervision", null]] },
    COMMON,
  ],
  censeur: [
    { t: "Discipline", items: [["Sanctions", null], ["Convocations des parents", null], ["Conseil de discipline", null], ["Historique disciplinaire", null]] },
    { t: "Examens officiels", items: [["Dossiers d'examens", null], ["Dossiers incomplets", null]] },
    { t: "Organisation", items: [["Emplois du temps de mon niveau", null], ["Devoirs et compositions", null]] },
    COMMON,
  ],
  surveillant_general: [
    { t: "Coordination", items: [["Absences du jour", "/portail"], ["Coordination des surveillants", null], ["Rapports par secteur", null], ["Retards et sorties", null]] },
    COMMON,
  ],
  surveillant: [
    { t: "Mon secteur", items: [["Portail : absences", "/portail"], ["Discipline du secteur", null], ["Justification d'absences", null], ["Rapports d'incident", null], ["Autorisations de sortie", null]] },
    COMMON,
  ],
  professeur: [
    { t: "En classe", items: [["Faire l'appel", "/appel"], ["Cahier de textes", null], ["Mon emploi du temps", null]] },
    { t: "Pédagogie", items: [["Leçons et exercices", null], ["Copies à corriger", null], ["Saisie des notes", null], ["Appréciations", null]] },
    COMMON,
  ],
  eleve: [
    { t: "Ma scolarité", items: [["Cours et devoirs", null], ["Mes notes et bulletins", null], ["Mon planning", null], ["Solde de scolarité", null]] },
    { t: "Démarches", items: [["Demandes administratives", null], ["Clubs et activités", null]] },
    COMMON,
  ],
};

export default function Tiles({ role }: { role: string }) {
  const groups = TILES[role] ?? [];
  const pending = role === "proviseur"
    ? (db.prepare("SELECT COUNT(*) c FROM users WHERE status='pending'").get() as { c: number }).c : 0;
  return (
    <div className="space-y-5 mb-8">
      {groups.map(g => (
        <div key={g.t}>
          <h2 className="text-sm font-semibold text-slate-500 mb-2">{g.t}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {g.items.map(([label, href]) =>
              href ? (
                <Link key={label} href={href}
                  className="bg-white rounded-xl shadow p-4 hover:bg-indigo-50 border border-transparent hover:border-indigo-300">
                  <div className="font-semibold text-sm">{label}</div>
                  {href === "/comptes" && pending > 0
                    ? <span className="inline-block mt-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{pending} en attente</span>
                    : <div className="text-xs text-green-700 mt-2">Disponible</div>}
                </Link>
              ) : (
                <div key={label} aria-disabled="true"
                  className="bg-slate-50 rounded-xl border border-dashed p-4 text-slate-400 cursor-not-allowed">
                  <div className="font-semibold text-sm">{label}</div>
                  <div className="text-xs mt-2">Bientôt</div>
                </div>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}