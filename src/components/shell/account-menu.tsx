"use client";

import { LogOut, UserRound as Ruler } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { authApi, ROLE_LABEL, type Account } from "@/lib/auth-api";
import { DEMO } from "@/lib/demo";
import { PLAN_INFO } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * The real signed-in account (Supabase), next to the sample data. Signed out: a link to sign in.
 * Signed in: the initial, and a menu with name, email, role, body data (patients) and sign-out.
 */
export function AccountMenu({ className, align = "end", side = "bottom" }: { className?: string; align?: "start" | "end"; side?: "top" | "bottom" }) {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    authApi.me().then((r) => live && setAccount(r.ok ? r.data.account : null));
    return () => {
      live = false;
    };
  }, []);

  if (account === undefined) return <span className={cn("size-9 rounded-full bg-sunken", className)} aria-hidden />;

  if (account === null) {
    if (DEMO) return null; // demo build: no sign-in (src/lib/demo.ts)
    return (
      <Link href="/autentificare" className={cn("inline-flex h-9 items-center rounded-full border border-hair bg-white px-3.5 text-[13px] font-semibold text-ink hover:border-ink/25", className)}>
        Intră în cont
      </Link>
    );
  }

  async function logout() {
    await authApi.logout();
    router.replace("/autentificare");
    router.refresh();
  }

  const name = account.fullName || account.email;
  return (
    <Popover>
      <PopoverTrigger className={cn("grid size-9 place-items-center rounded-full bg-ink text-[13px] font-bold text-white", className)} aria-label={`Cont: ${name}`}>
        {name.slice(0, 1).toUpperCase()}
      </PopoverTrigger>
      <PopoverContent align={align} side={side} className="w-64 rounded-2xl bg-white p-3">
        <div className="px-1">
          <div className="truncate text-[14px] font-bold text-ink">{name}</div>
          <div className="truncate text-[12.5px] text-ink-2">{account.email}</div>
          <div className="mt-2 inline-flex rounded-full bg-sunken px-2.5 py-0.5 text-[11.5px] font-semibold text-ink-2">{ROLE_LABEL[account.role]}</div>
        </div>
        {account.role === "user" && (
          <Link href={account.needsBodyProfile ? "/date-corporale" : "/profil"} className="mt-2 flex h-9 items-center gap-2 rounded-xl px-2 text-[13.5px] font-semibold text-ink hover:bg-sunken">
            <Ruler className="size-4" aria-hidden />
            {account.needsBodyProfile ? "Completează datele tale" : account.plan ? `Profilul tău · ${PLAN_INFO[account.plan].name}` : "Profilul tău"}
          </Link>
        )}
        <button type="button" onClick={logout} className="flex h-9 items-center gap-2 rounded-xl px-2 text-[13.5px] font-semibold text-ink hover:bg-sunken">
          <LogOut className="size-4" aria-hidden />
          Ieși din cont
        </button>
      </PopoverContent>
    </Popover>
  );
}
