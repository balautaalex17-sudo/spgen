"use client";

import Link from "next/link";
import { useState } from "react";
import { authApi } from "@/lib/auth-api";
import { AuthHeading, Field, FormError, SubmitButton } from "./fields";
import { PinStep } from "./pin-step";
import { useSignedIn } from "./use-signed-in";

type Step = "email" | "pin" | "password";

/** Email → PIN from email → new password. */
export function ForgotFlow() {
  const signedIn = useSignedIn();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendPin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await authApi.forgotPassword(email);
    setBusy(false);
    if (r.ok) setStep("pin");
    else setError(r.error.message);
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await authApi.resetPassword(password);
    if (r.ok) return signedIn(r.data.account);
    setBusy(false);
    setError(r.error.message);
  }

  if (step === "pin") {
    return (
      <PinStep
        title="Verifică emailul"
        email={email}
        submitLabel="Continuă"
        onSubmit={async (pin) => {
          const r = await authApi.verifyResetPin({ email, pin });
          if (r.ok) setStep("password");
          return r;
        }}
        onResend={() => authApi.forgotPassword(email)}
        onBack={() => setStep("email")}
      />
    );
  }

  if (step === "password") {
    return (
      <form onSubmit={savePassword} className="flex flex-col gap-4">
        <AuthHeading title="Parolă nouă">Codul e corect. Alege parola nouă pentru {email}.</AuthHeading>
        <Field label="Parola nouă" name="password" type="password" autoComplete="new-password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
        <FormError message={error} />
        <SubmitButton busy={busy}>Salvează și intră</SubmitButton>
      </form>
    );
  }

  return (
    <form onSubmit={sendPin} className="flex flex-col gap-4">
      <AuthHeading title="Ai uitat parola?">Scrie emailul contului. Dacă există, îți trimitem un cod ca să confirmi că ești tu.</AuthHeading>
      <Field label="Email" name="email" type="email" autoComplete="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
      <FormError message={error} />
      <SubmitButton busy={busy}>Trimite codul</SubmitButton>
      <p className="text-center text-[13.5px] text-ink-2">
        <Link href="/autentificare" className="font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink">
          Înapoi la autentificare
        </Link>
      </p>
    </form>
  );
}
