"use client";
import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

type Field = { name: string; label: string; type?: string; autoComplete?: string; required?: boolean };

export function AuthForm({
  action, fields, submit, footer, hidden,
}: {
  action: (s: FormState, fd: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  footer?: { text: string; href: string; link: string }[];
  hidden?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-3">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <label key={f.name} className="block space-y-1">
          <span className="label">{f.label}</span>
          <input className="input" name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} required={f.required ?? true} />
        </label>
      ))}
      {state?.error && <p className="rounded-lg border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">{state.error}</p>}
      {state?.ok && <p className="rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-sm text-ok">{state.ok}</p>}
      <button className="btn btn-primary w-full py-2.5" disabled={pending}>{pending ? "Please wait…" : submit}</button>
      {footer && (
        <div className="flex flex-col items-center gap-1 pt-1 text-sm text-muted">
          {footer.map((f) => (
            <span key={f.href}>
              {f.text} <Link className="font-semibold text-violet hover:underline" href={f.href}>{f.link}</Link>
            </span>
          ))}
        </div>
      )}
    </form>
  );
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="ambient grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl brand-bar font-display text-lg font-black text-white">C</div>
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        <div className="card p-5">{children}</div>
        <p className="mt-4 text-center text-xs text-faint">SSC CGL 2027 · ASO target · PYQ-first preparation</p>
      </div>
    </main>
  );
}
