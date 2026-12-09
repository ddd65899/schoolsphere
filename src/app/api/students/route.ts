import { NextResponse } from "next/server";
import db from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET() {
  if (!(await requireRole("professeur", "proviseur", "intendante", "surveillant")))
    return NextResponse.json({ error: "Interdit" }, { status: 403 });
  return NextResponse.json({ rows: db.prepare("SELECT id,name,classe FROM students ORDER BY classe,name").all() });
}