"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ImageIcon, Loader2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { signIn, signUp, useSession } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { useToast } from "@/components/toast-provider";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { hasErrors, validateRegisterForm, type FieldErrors } from "@/lib/validation";

export function RegisterForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const router = useRouter();
  const { success, error } = useToast();
  const { data, isPending } = useSession();
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    photoURL: "",
    password: "",
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  React.useEffect(() => {
    if (!isPending && data?.user) {
      router.replace(redirectTo);
    }
  }, [isPending, data, redirectTo, router]);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateRegisterForm(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      error("Check your details", "Please fix the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: form.photoURL.trim() || undefined,
        callbackURL: redirectTo,
      });
      if (result?.error) {
        const message = result.error.message || "Unable to create your account.";
        if (message.toLowerCase().includes("already")) {
          setErrors({ email: "An account with this email already exists." });
        }
        error("Registration failed", message);
        return;
      }
      clearTokenCache();
      success("Account created!", "Welcome to Kindora. Your account is ready.");
      router.push(redirectTo);
      router.refresh();
    } catch {
      error("Registration failed", "Unable to reach the authentication service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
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
          "Google sign-up unavailable",
          notConfigured
            ? "Google OAuth is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the client .env file."
            : rawMessage
        );
      }
    } catch {
      setGoogleLoading(false);
      error(
        "Google sign-up unavailable",
        "Google OAuth is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the client .env file."
      );
    }
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Join the Kindora community</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Create your account to start organizing and joining local impact events.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="register-name" className="label-base">
            Full name
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Amina Rahman"
              className="input-base pl-9"
              aria-invalid={Boolean(errors.name)}
            />
          </div>
          {errors.name ? <p className="field-error">{errors.name}</p> : null}
        </div>

        <div>
          <label htmlFor="register-email" className="label-base">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="register-email"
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
          <label htmlFor="register-photo" className="label-base">
            Photo URL <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <div className="relative">
            <ImageIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="register-photo"
              type="url"
              autoComplete="photo"
              value={form.photoURL}
              onChange={(event) => updateField("photoURL", event.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="input-base pl-9"
              aria-invalid={Boolean(errors.photoURL)}
            />
          </div>
          {errors.photoURL ? <p className="field-error">{errors.photoURL}</p> : null}
        </div>

        <div>
          <label htmlFor="register-password" className="label-base">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              placeholder="At least 6 characters"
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
          {errors.password ? (
            <p className="field-error">{errors.password}</p>
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Must include an uppercase letter, a lowercase letter, and at least 6 characters.
            </p>
          )}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton
        label="Sign up with Google"
        loading={googleLoading}
        disabled={submitting}
        onClick={handleGoogleSignUp}
      />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={redirectTo !== "/" ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"}
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
