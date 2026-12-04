"use client";

import { useRouter } from "next/navigation";
import type { Account } from "@/lib/auth-api";

/** After sign-in: go to the account's home (patients → /program, trainers → /terapeut). */
export function useSignedIn() {
  const router = useRouter();
  return (account: Account) => {
    router.replace(account.redirectTo);
    router.refresh();
  };
}
