import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "schoolsphere.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS students(
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  classe TEXT NOT NULL,
  matricule TEXT,
  sexe TEXT,
  date_naissance TEXT,
  lieu_naissance TEXT,
  parent_nom TEXT,
  parent_tel TEXT);
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY,
  nom TEXT NOT NULL,
  prenom TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL COLLATE NOCASE,
  telephone TEXT NOT NULL,
  sexe TEXT,
  date_naissance TEXT NOT NULL,
  lieu_naissance TEXT NOT NULL,
  matiere TEXT,
  secteur TEXT,
  pw_hash TEXT NOT NULL,
  student_id INTEGER UNIQUE REFERENCES students(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE UNIQUE INDEX IF NOT EXISTS uniq_role ON users(role)
  WHERE role IN ('proviseur','intendante');
CREATE TABLE IF NOT EXISTS payments(
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  amount INTEGER NOT NULL, paid_on TEXT NOT NULL, receipt TEXT,
  by_user TEXT NOT NULL, cancelled_reason TEXT);
CREATE TABLE IF NOT EXISTS absences(
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  day TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'signale', by_user TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notes(
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  matiere TEXT NOT NULL, valeur REAL NOT NULL, coef INTEGER NOT NULL DEFAULT 1, sequence INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS audit(
  id INTEGER PRIMARY KEY, at TEXT NOT NULL, user TEXT NOT NULL, action TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS config(key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT OR IGNORE INTO config(key,value) VALUES ('fee','25000'),('penalty','2000'),('deadline','2026-12-31');
`);

for (const col of [
  "status TEXT NOT NULL DEFAULT 'active'", "status_by TEXT", "status_at TEXT",
  "classe TEXT", "parent_nom TEXT", "parent_tel TEXT",
]) {
  try { db.exec(`ALTER TABLE users ADD COLUMN ${col}`); } catch {}
}

try { db.exec("CREATE UNIQUE INDEX IF NOT EXISTS uniq_sg ON users(role) WHERE role='surveillant_general' AND status!='rejected'"); } catch {}

try { db.exec("ALTER TABLE users ADD COLUMN contact_public INTEGER NOT NULL DEFAULT 0"); } catch {}

export const audit = (user: string, action: string) =>
  db.prepare("INSERT INTO audit(at,user,action) VALUES (datetime('now'),?,?)").run(user, action);

export function getConfig() {
  const c = Object.fromEntries(
    (db.prepare("SELECT key,value FROM config").all() as { key: string; value: string }[]).map(r => [r.key, r.value]));
  const late = new Date().toISOString().slice(0, 10) > c.deadline;
  return { fee: +c.fee, penalty: +c.penalty, deadline: c.deadline, due: +c.fee + (late ? +c.penalty : 0) };
}
export default db;