import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";
import { ManageEventsClient } from "@/components/events/manage-events-client";

export const metadata: Metadata = {
  title: "Manage Events — Kindora",
};

export default function ManageEventsPage() {
  return (
    <ProtectedRoute>
      <ManageEventsClient />
    </ProtectedRoute>
  );
}
