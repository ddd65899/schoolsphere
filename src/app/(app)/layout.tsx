import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/constants";
import LogoutButton from "./LogoutButton";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect("/login");
  return (
    <div className="min-h-screen md:flex bg-slate-100">
      <aside className="bg-slate-900 text-white md:w-60 p-4">
        <div className="text-xl font-bold">SchoolSphere</div>
        <div className="text-xs text-slate-400 mb-4">{s.name} · {ROLE_LABEL[s.role] ?? s.role}</div>
        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          <Link href="/dashboard" className="px-3 py-2 rounded hover:bg-slate-800 whitespace-nowrap">Tableau de bord</Link>
          <Link href="/" className="px-3 py-2 rounded hover:bg-slate-800 whitespace-nowrap">Page d'accueil</Link>
        </nav>
        <LogoutButton />
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}