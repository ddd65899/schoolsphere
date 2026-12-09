"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const r = useRouter();
  return (
    <button className="mt-4 text-sm text-slate-300 underline"
      onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); r.push("/login"); r.refresh(); }}>
      Déconnexion</button>
  );
}