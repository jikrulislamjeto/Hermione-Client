"use client";

import * as React from "react";
import { CalendarDays, ImageIcon, Loader2, Mail, RefreshCw, UserRound } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { ApiError, usersApi } from "@/lib/api";
import type { KindoraUser } from "@/lib/types";
import {
  hasErrors,
  validateProfileForm,
  type FieldErrors,
} from "@/lib/validation";
import { formatDateShort } from "@/lib/format";
import { UserAvatar } from "@/components/user-avatar";
import { Skeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";

export function ProfileClient() {
  const { refetch } = useSession();
  const { success, error } = useToast();
  const [profile, setProfile] = React.useState<KindoraUser | null>(null);
  const [form, setForm] = React.useState({ name: "", image: "" });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    usersApi
      .me()
      .then((data) => {
        if (cancelled) return;
        setProfile(data.user);
        setForm({ name: data.user.name, image: data.user.image || "" });
      })
      .catch((err: Error) => {
        if (!cancelled) setLoadError(err.message || "Unable to load your profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function updateField(field: "name" | "image", value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateProfileForm(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      error("Check your profile", "Please fix the highlighted fields and try again.");
      return;
    }

    setSaving(true);
    try {
      const result = await usersApi.updateMe({
        name: form.name.trim(),
        image: form.image.trim() || null,
      });
      setProfile(result.user);
      success("Profile updated", result.message || "Your profile has been saved.");
      await refetch();
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.errors) setErrors(apiError.errors);
      error("Update failed", apiError.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="card-surface space-y-4 p-6">
          <Skeleton className="mx-auto size-24 rounded-full" />
          <Skeleton className="mx-auto h-6 w-40" />
          <Skeleton className="mx-auto h-4 w-52" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="card-surface space-y-4 p-6">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <EmptyState
        title="Could not load your profile"
        description={loadError || "Something went wrong."}
        action={
          <Button
            variant="outline"
            onClick={() => {
              setLoading(true);
              setLoadError(null);
              setReloadKey((key) => key + 1);
            }}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="card-surface h-fit p-6 text-center sm:p-8">
        <UserAvatar
          name={form.name || profile.name}
          image={form.image || null}
          className="mx-auto size-24 text-2xl"
        />
        <h2 className="mt-4 text-xl font-bold">{form.name || profile.name}</h2>
        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <Mail className="size-3.5" aria-hidden="true" />
          {profile.email}
        </p>
        {profile.createdAt ? (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Member since {formatDateShort(profile.createdAt)}
          </p>
        ) : null}
        <div className="mt-6 rounded-xl border border-border bg-secondary/40 p-4 text-left text-sm text-muted-foreground">
          Your profile picture and display name appear on events you create and on the
          participant lists of events you join.
        </div>
      </aside>

      <div className="card-surface p-6 sm:p-8">
        <h2 className="text-xl font-bold">Edit profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your display name and profile photo URL.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="profile-name" className="label-base">
              Display name
            </label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="input-base pl-9"
                aria-invalid={Boolean(errors.name)}
              />
            </div>
            {errors.name ? <p className="field-error">{errors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="profile-email" className="label-base">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="profile-email"
                type="email"
                value={profile.email}
                readOnly
                disabled
                className="input-base pl-9"
              />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Your email is used for sign-in and cannot be changed here.
            </p>
          </div>

          <div>
            <label htmlFor="profile-image" className="label-base">
              Profile photo URL
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="profile-image"
                type="url"
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="input-base pl-9"
                aria-invalid={Boolean(errors.image)}
              />
            </div>
            {errors.image ? (
              <p className="field-error">{errors.image}</p>
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Leave empty to remove your profile picture.
              </p>
            )}
          </div>

          <Button type="submit" disabled={saving} className="h-10 px-5">
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </div>
    </div>
  );
}
