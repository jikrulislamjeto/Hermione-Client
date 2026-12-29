import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account — Kindora",
};

function safeRedirect(value: string | string[] | undefined) {
  const redirect = Array.isArray(value) ? value[0] : value;
  if (!redirect || !redirect.startsWith("/") || redirect.startsWith("//")) return "/";
  return redirect;
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);

  return (
    <div className="section-container flex justify-center py-12 lg:py-20">
      <div className="w-full max-w-md">
        <RegisterForm redirectTo={redirectTo} />
      </div>
    </div>
  );
}
