"use client";

import Link from "next/link";
import { useState } from "react";
import { authApi } from "@/lib/auth-api";
import { AuthHeading, Field, FormError, SubmitButton } from "./fields";
import { PinStep } from "./pin-step";
import { useSignedIn } from "./use-signed-in";

export function LoginForm() {
  const signedIn = useSignedIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The account exists but was never confirmed: ask for the PIN instead. */
  const [confirming, setConfirming] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await authApi.login({ email, password });
    if (r.ok) return signedIn(r.data.account);
    if (r.error.code === "email_not_confirmed") {
      const sent = await authApi.resend(email);
      setBusy(false);
      if (sent.ok) return setConfirming(true);
      return setError(sent.error.message);
    }
    setBusy(false);
    setError(r.error.message);
  }

  if (confirming) {
    return (
      <PinStep
        title="Confirmă contul"
        email={email}
        submitLabel="Confirmă și intră"
        onSubmit={async (pin) => {
          const r = await authApi.confirm({ email, pin });
          if (r.ok) signedIn(r.data.account);
          return r;
        }}
        onResend={() => authApi.resend(email)}
        onBack={() => setConfirming(false)}
      />
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <AuthHeading title="Intră în cont">Pentru pacienți și kinetoterapeuți.</AuthHeading>
      <Field label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Parolă" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="-mt-1 text-right">
        <Link href="/parola-uitata" className="text-[13px] font-semibold text-ink-2 hover:text-ink">
          Ai uitat parola?
        </Link>
      </div>
      <FormError message={error} />
      <SubmitButton busy={busy}>Intră</SubmitButton>
      <p className="text-center text-[13.5px] text-ink-2">
        N-ai cont?{" "}
        <Link href="/inregistrare" className="font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink">
          Creează unul
        </Link>
      </p>
    </form>
  );
}
