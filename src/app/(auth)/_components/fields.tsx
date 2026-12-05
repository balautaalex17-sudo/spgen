"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-[24px] font-extrabold tracking-[-0.03em] text-ink">{title}</h1>
      {children && <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}

export function Field({ label, hint, className, ...input }: React.ComponentProps<"input"> & { label: string; hint?: React.ReactNode }) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        className="h-11 w-full rounded-xl border border-hair bg-page/40 px-3.5 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-2/60 focus:border-ink/40 focus:bg-white focus:ring-3 focus:ring-ink/10"
        {...input}
      />
      {hint && <p className="text-[12.5px] text-ink-2">{hint}</p>}
    </div>
  );
}

/** A password input with an eye button that shows or hides what was typed. */
export function PasswordField({ label, hint, className, ...input }: Omit<React.ComponentProps<"input">, "type"> & { label: string; hint?: React.ReactNode }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={shown ? "text" : "password"}
          className="h-11 w-full rounded-xl border border-hair bg-page/40 pl-3.5 pr-12 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-2/60 focus:border-ink/40 focus:bg-white focus:ring-3 focus:ring-ink/10"
          {...input}
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? "Ascunde parola" : "Arată parola"}
          aria-pressed={shown}
          className="absolute inset-y-0 right-1 my-auto grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-sunken/70 hover:text-ink focus-visible:ring-3 focus-visible:ring-ink/15 focus-visible:outline-none"
        >
          {shown ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      </div>
      {hint && <p className="text-[12.5px] text-ink-2">{hint}</p>}
    </div>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-full bg-brand text-[15px] font-bold text-ink shadow-[0_10px_24px_-12px_rgba(190,170,0,0.55)] transition-colors hover:bg-brand-ink disabled:opacity-60"
    >
      {busy ? "Un moment…" : children}
    </button>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-brand-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-ink">
      {message}
    </p>
  );
}

export function TextButton({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={cn("text-[13.5px] font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink disabled:opacity-50", className)} {...props} />;
}
