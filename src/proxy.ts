import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (p === "/" || p.startsWith("/login") || p.startsWith("/api/auth")) return NextResponse.next();
  if (!req.cookies.get("ss"))
    return p.startsWith("/api")
      ? NextResponse.json({ error: "Non connecté" }, { status: 401 })
      : NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next|favicon.ico).*)"] };
