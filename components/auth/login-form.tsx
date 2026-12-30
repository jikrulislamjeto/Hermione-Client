"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { signIn, useSession } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { useToast } from "@/components/toast-provider";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { hasErrors, validateLoginForm, type FieldErrors } from "@/lib/validation";

export function LoginForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const router = useRouter();
  const { success, error } = useToast();
  const { data, isPending } = useSession();
  const [form, setForm] = React.useState({ email: "", password: "" });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  React.useEffect(() => {
    if (!isPending && data?.user) {
      router.replace(redirectTo);
    }
  }, [isPending, data, redirectTo, router]);

  function updateField(field: "email" | "password", value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateLoginForm(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      error("Check your details", "Please fix the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    try {
      // Omit callbackURL so Better Auth does not trigger a full-page redirect
      // that would unmount the toast before it is visible. We navigate with the
      // Next.js router below so the ToastProvider stays mounted.
      const result = await signIn.email({
        email: form.email.trim(),
        password: form.password,
      });
      if (result?.error) {
        error("Login failed", result.error.message || "Invalid email or password.");
        return;
      }
      clearTokenCache();
      success("Welcome back!", "You are now signed in to Kindora.");
      router.push(redirectTo);
      router.refresh();
    } catch {
      error("Login failed", "Unable to reach the authentication service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });
      if (result?.error) {
        setGoogleLoading(false);
        const rawMessage = result.error.message || "";
        const notConfigured = !rawMessage || /provider not found/i.test(rawMessage);
        error(
          "Google login unavailable",
          notConfigured
            ? "Google OAuth is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the client .env file."
            : rawMessage
        );
      }
    } catch {
      setGoogleLoading(false);
      error(
        "Google login unavailable",
        "Google OAuth is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the client .env file."
      );
    }
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back to Kindora</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to create events, join community drives, and track your impact.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="label-base">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="you@example.com"
              className="input-base pl-9"
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          {errors.email ? <p className="field-error">{errors.email}</p> : null}
        </div>

        <div>
          <label htmlFor="login-password" className="label-base">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder="Your password"
              className="input-base pr-10 pl-9"
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? <p className="field-error">{errors.password}</p> : null}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {submitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton
        label="Continue with Google"
        loading={googleLoading}
        disabled={submitting}
        onClick={handleGoogleLogin}
      />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Kindora?{" "}
        <Link
          href={redirectTo !== "/" ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register"}
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
