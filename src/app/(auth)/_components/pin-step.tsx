"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { ApiResult } from "@/lib/auth-api";
import { AuthHeading, Field, FormError, SubmitButton, TextButton } from "./fields";

/** Asks for the PIN emailed to `email`. `onSubmit` checks it; `onResend` emails a new one. */
export function PinStep({
  title,
  email,
  submitLabel,
  onSubmit,
  onResend,
  onBack,
}: {
  title: string;
  email: string;
  submitLabel: string;
  onSubmit: (pin: string) => Promise<ApiResult<unknown>>;
  onResend: () => Promise<ApiResult<unknown>>;
  onBack: () => void;
}) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await onSubmit(pin);
    setBusy(false);
    if (!r.ok) setError(r.error.message);
  }

  async function resend() {
    setBusy(true);
    setError(null);
    const r = await onResend();
    setBusy(false);
    if (r.ok) toast.success(`Ți-am trimis un cod nou la ${email}.`);
    else setError(r.error.message);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <AuthHeading title={title}>
        Ți-am trimis un cod pe email la <span className="font-semibold text-ink">{email}</span>. Scrie-l aici.
      </AuthHeading>
      <Field
        label="Codul din email"
        name="pin"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]*"
        maxLength={12}
        required
        autoFocus
        placeholder="123456"
        className="[&_input]:text-center [&_input]:font-mono [&_input]:text-[22px] [&_input]:tracking-[0.35em]"
        value={pin}
        onChange={(e) => setPin(e.target.value)}
      />
      <FormError message={error} />
      <SubmitButton busy={busy}>{submitLabel}</SubmitButton>
      <div className="flex items-center justify-between">
        <TextButton onClick={onBack} disabled={busy}>
          Înapoi
        </TextButton>
        <TextButton onClick={resend} disabled={busy}>
          Trimite alt cod
        </TextButton>
      </div>
    </form>
  );
}
