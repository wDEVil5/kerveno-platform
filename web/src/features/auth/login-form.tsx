"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

const input =
  "w-full rounded-kv-sm border border-border bg-surface px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-accent";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      {state.message && (
        <p role="alert" className="rounded-kv-sm border border-red-600 p-3 text-sm">{state.message}</p>
      )}
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium">Correo</label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} className={input} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium">Contraseña</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      <button type="submit" disabled={pending}
        className="self-start rounded-kv-sm bg-action px-5 py-2.5 font-medium text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60">
        {pending ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
