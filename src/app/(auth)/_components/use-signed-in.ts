"use client";

import { useRouter } from "next/navigation";
import type { Account } from "@/lib/auth-api";

/** A ?next= path we may send the user back to after sign-in. Only meeting links, so it can't be used as an open redirect. */
function nextPath(): string | null {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/meeting\/[a-z0-9-]+$/i.test(next) ? next : null;
}

/** After sign-in: back to the meeting link that sent them here, else the account's home (patients → /program, trainers → /terapeut). */
export function useSignedIn() {
  const router = useRouter();
  return (account: Account) => {
    router.replace(nextPath() ?? account.redirectTo);
    router.refresh();
  };
}
