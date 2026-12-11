"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";

const inputClass =
  "w-full min-h-[44px] rounded-xl border border-line bg-surface2 px-3 py-2.5 text-[16px] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-forest/45 focus:bg-card sm:min-h-0 sm:text-[12.5px]";

export default function AuthForm({ mode = "sign-in" }) {
  const isSignUp = mode === "sign-up";
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (isSignUp && password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }

    setBusy(true);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            email: email.trim(),
            password,
            name: name.trim() || email.split("@")[0],
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            rememberMe: true,
          });

      if (result?.error) {
        setError(
          result.error.message ||
            (isSignUp ? "Could not create your account." : "Could not sign you in.")
        );
        setBusy(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {isSignUp ? (
        <Field label="Name" hint="Optional — used only to greet you.">
          <input
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className={inputClass}
          />
        </Field>
      ) : null}

      <Field label="Email">
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className={inputClass}
        />
      </Field>

      <Field label="Password" hint={isSignUp ? "At least 8 characters." : undefined}>
        <input
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          className={inputClass}
        />
      </Field>

      {error ? (
        <p className="rounded-xl bg-dangerBg px-3 py-2 text-[11px] leading-relaxed text-dangerFg">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={busy} className="w-full justify-center py-2.5">
        {busy
          ? isSignUp
            ? "Creating account…"
            : "Signing in…"
          : isSignUp
            ? "Create account"
            : "Sign in"}
      </Button>

      <p className="text-center text-[10.5px] text-muted">
        {isSignUp ? "Already have an account? " : "New here? "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-semibold text-ink underline-offset-4 hover:underline"
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
