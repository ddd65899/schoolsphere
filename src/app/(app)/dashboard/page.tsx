import db, { getConfig } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/constants";
import Tiles from "./Tiles";

const Card = ({ l, v }: { l: string; v: string | number }) => (
  <div className="bg-white rounded-xl shadow p-4"><div className="text-xs text-slate-500">{l}</div><div className="text-xl font-bold">{v}</div></div>);

export default async function Dashboard() {
  const s = (await getSession())!;
  const one = (q: string, ...a: any[]) => (db.prepare(q).get(...a) as any).c as number;

  const head = (<>
    <h1 className="text-2xl font-bold">Tableau de bord</h1>
    <p className="text-sm text-slate-500 mb-5">{s.name} · {ROLE_LABEL[s.role] ?? s.role}</p>
  </>);

  if (s.role === "proviseur") {
    const total = one("SELECT COUNT(*) c FROM students");
    const paid = one("SELECT COUNT(*) c FROM payments WHERE cancelled_reason IS NULL");
    const cash = one("SELECT COALESCE(SUM(amount),0) c FROM payments WHERE cancelled_reason IS NULL");
    const abs = one("SELECT COUNT(*) c FROM absences WHERE day=date('now')");
    const audit = db.prepare("SELECT at,user,action FROM audit ORDER BY id DESC LIMIT 15").all() as any[];
    return (<>
      {head}
      <Tiles role={s.role} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card l="Élèves" v={total} /><Card l="Ont payé" v={`${paid} / ${total}`} />
        <Card l="Encaissé" v={cash.toLocaleString("fr-FR") + " FCFA"} /><Card l="Absents aujourd'hui" v={abs} />
      </div>
      <h2 className="font-semibold mb-2">Journal d'audit</h2>
      <div className="bg-white rounded-xl shadow divide-y text-sm">
        {audit.map((a, i) => <div key={i} className="p-3"><span className="text-slate-400">{a.at}</span> · <b>{a.user}</b> : {a.action}</div>)}
      </div>
    </>);
  }

  if (s.role === "eleve") {
    const me = db.prepare("SELECT st.id,st.name,st.classe FROM users u JOIN students st ON st.id=u.student_id WHERE u.id=?").get(s.id) as any;
    if (me) {
      const paid = one("SELECT COUNT(*) c FROM payments WHERE student_id=? AND cancelled_reason IS NULL", me.id) > 0;
      const abs = one("SELECT COUNT(*) c FROM absences WHERE student_id=?", me.id);
      return (<>
        {head}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card l="Classe" v={me.classe} />
          <Card l="Scolarité" v={paid ? "Payée" : getConfig().due.toLocaleString("fr-FR") + " FCFA dus"} />
          <Card l="Absences" v={abs} />
        </div>
        <Tiles role={s.role} />
      </>);
    }
  }

  return (<>{head}<Tiles role={s.role} /></>);
}