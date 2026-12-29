import type { Metadata } from "next";
import { HeartHandshake, ShieldCheck, UsersRound } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login — Kindora",
};

function safeRedirect(value: string | string[] | undefined) {
  const redirect = Array.isArray(value) ? value[0] : value;
  if (!redirect || !redirect.startsWith("/") || redirect.startsWith("//")) return "/";
  return redirect;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);

  return (
    <div className="section-container grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
      <div className="hidden lg:block">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <HeartHandshake className="size-3.5" aria-hidden="true" />
          Small Actions, Meaningful Change
        </span>
        <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight">
          Your community needs your hands.
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
          Sign in to organize cleanups, plantation drives, donation campaigns, and more with
          neighbors who care.
        </p>
        <div className="mt-8 space-y-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UsersRound className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">Join local initiatives</p>
              <p className="text-sm text-muted-foreground">Find and join events happening near you.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">Organize with confidence</p>
              <p className="text-sm text-muted-foreground">Create and manage your own events securely.</p>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <LoginForm redirectTo={redirectTo} />
      </div>
    </div>
  );
}
