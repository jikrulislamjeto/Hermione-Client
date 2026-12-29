import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";
import { CreateEventClient } from "@/components/events/create-event-client";

export const metadata: Metadata = {
  title: "Create Event — Kindora",
};

export default function CreateEventPage() {
  return (
    <ProtectedRoute>
      <CreateEventClient />
    </ProtectedRoute>
  );
}
