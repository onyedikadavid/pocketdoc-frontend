"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ light = false }: { light?: boolean }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      title="Log out"
      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
        light ? "bg-white/10 text-white hover:bg-white/20" : "bg-mist-200 text-ink-700 hover:bg-mist-100"
      }`}
    >
      <LogOut size={16} />
    </button>
  );
}
