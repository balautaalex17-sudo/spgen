"use client";

import { useId } from "react";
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

export function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-full bg-brand text-[15px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(240,83,43,0.9)] transition-colors hover:bg-brand-ink disabled:opacity-60"
    >
      {busy ? "Un moment…" : children}
    </button>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-brand-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-brand-ink">
      {message}
    </p>
  );
}

export function TextButton({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={cn("text-[13.5px] font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink disabled:opacity-50", className)} {...props} />;
}
