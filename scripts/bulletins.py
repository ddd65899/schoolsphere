import sqlite3, sys, os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

DB = "schoolsphere.db"
classe = sys.argv[1] if len(sys.argv) > 1 else "6e A"
sequence = int(sys.argv[2]) if len(sys.argv) > 2 else 1
os.makedirs("bulletins", exist_ok=True)

con = sqlite3.connect(DB)
students = con.execute("SELECT id, name FROM students WHERE classe=? ORDER BY name", (classe,)).fetchall()

def moyennes(sid):
    rows = con.execute("""SELECT matiere, SUM(valeur*coef)*1.0/SUM(coef), SUM(coef)
                          FROM notes WHERE student_id=? AND sequence=? GROUP BY matiere""", (sid, sequence)).fetchall()
    total_coef = sum(r[2] for r in rows)
    generale = sum(r[1] * r[2] for r in rows) / total_coef if total_coef else None
    return rows, generale

data = {sid: (name, *moyennes(sid)) for sid, name in students}
classement = sorted([(v[2], sid) for sid, v in data.items() if v[2] is not None], reverse=True)
rang = {sid: i + 1 for i, (_, sid) in enumerate(classement)}

def appreciation(m):
    return "Excellent" if m >= 16 else "Bien" if m >= 14 else "Assez bien" if m >= 12 else "Passable" if m >= 10 else "Insuffisant"

for sid, (name, matieres, generale) in data.items():
    if generale is None:
        continue
    path = f"bulletins/{classe.replace(' ', '_')}_{name.replace(' ', '_')}_seq{sequence}.pdf"
    c = canvas.Canvas(path, pagesize=A4)
    c.setFont("Helvetica-Bold", 16); c.drawString(50, 790, "BULLETIN DE NOTES")
    c.setFont("Helvetica", 12)
    c.drawString(50, 765, f"Élève : {name}    Classe : {classe}    Séquence : {sequence}")
    y = 725
    c.setFont("Helvetica-Bold", 11); c.drawString(50, y, "Matière"); c.drawString(300, y, "Moyenne /20"); c.drawString(420, y, "Coef")
    c.setFont("Helvetica", 11)
    for mat, moy, coef in matieres:
        y -= 20
        c.drawString(50, y, mat); c.drawString(300, y, f"{moy:.2f}"); c.drawString(420, y, str(coef))
    y -= 35
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, y, f"Moyenne générale : {generale:.2f}/20   Rang : {rang[sid]}/{len(rang)}   {appreciation(generale)}")
    c.save()
    print("Généré :", path)