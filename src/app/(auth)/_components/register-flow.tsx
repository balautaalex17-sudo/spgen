"use client";

import Link from "next/link";
import { useState } from "react";
import { authApi, ROLE_LABEL, type AccountRole } from "@/lib/auth-api";
import { cn } from "@/lib/utils";
import { AuthHeading, Field, FormError, PasswordField, SubmitButton } from "./fields";
import { PinStep } from "./pin-step";
import { useSignedIn } from "./use-signed-in";

const ROLES: { value: AccountRole; hint: string }[] = [
  { value: "user", hint: "Fac exercițiile acasă" },
  { value: "trainer", hint: "Îmi urmăresc pacienții" },
];

export function RegisterFlow() {
  const signedIn = useSignedIn();
  const [role, setRole] = useState<AccountRole>("user");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pinSentTo, setPinSentTo] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== password2) {
      setError("Parolele nu se potrivesc. Scrie aceeași parolă în ambele câmpuri.");
      return;
    }
    setBusy(true);
    setError(null);
    const r = await authApi.register({ email, password, fullName, role, phone });
    setBusy(false);
    if (r.ok) setPinSentTo(r.data.email);
    else setError(r.error.message);
  }

  if (pinSentTo) {
    return (
      <PinStep
        title="Confirmă contul"
        email={pinSentTo}
        submitLabel="Confirmă contul"
        onSubmit={async (pin) => {
          const r = await authApi.confirm({ email: pinSentTo, pin });
          if (r.ok) signedIn(r.data.account);
          return r;
        }}
        onResend={() => authApi.resend(pinSentTo)}
        onBack={() => setPinSentTo(null)}
      />
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <AuthHeading title="Creează cont">Îți trimitem un cod pe email ca să confirmi că adresa e a ta.</AuthHeading>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-[13px] font-semibold text-ink">Sunt</legend>
        {ROLES.map((r) => (
          <label
            key={r.value}
            className={cn(
              "flex cursor-pointer flex-col rounded-2xl border p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ink/15",
              role === r.value ? "border-ink bg-sunken/60" : "border-hair hover:border-ink/25",
            )}
          >
            <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="sr-only" />
            <span className="text-[14px] font-bold text-ink">{ROLE_LABEL[r.value]}</span>
            <span className="text-[12.5px] text-ink-2">{r.hint}</span>
          </label>
        ))}
      </fieldset>
      <Field label="Nume" name="name" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
      <Field label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Telefon" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0722 123 456" required value={phone} onChange={(e) => setPhone(e.target.value)} />
      <PasswordField label="Parolă" name="password" autoComplete="new-password" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
      <PasswordField
        label="Confirmă parola"
        name="password-confirm"
        autoComplete="new-password"
        required
        value={password2}
        onChange={(e) => setPassword2(e.target.value)}
        aria-invalid={password2.length > 0 && password2 !== password}
        hint={password2.length > 0 && password2 !== password ? "Parolele nu se potrivesc încă." : undefined}
      />
      <FormError message={error} />
      <SubmitButton busy={busy}>Creează contul</SubmitButton>
      <p className="text-center text-[13.5px] text-ink-2">
        Ai deja cont?{" "}
        <Link href="/autentificare" className="font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink">
          Intră
        </Link>
      </p>
    </form>
  );
}
