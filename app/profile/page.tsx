import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";
import { ProfileClient } from "@/components/profile/profile-client";

export const metadata: Metadata = {
  title: "Profile — Kindora",
};

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <div className="section-container py-10 sm:py-14">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Your account
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Profile</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Manage how you appear to organizers and volunteers across Kindora.
          </p>
        </div>
        <ProfileClient />
      </div>
    </ProtectedRoute>
  );
}
