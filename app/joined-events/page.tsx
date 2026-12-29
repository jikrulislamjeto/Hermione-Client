import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/protected-route";
import { JoinedEventsClient } from "@/components/events/joined-events-client";

export const metadata: Metadata = {
  title: "Joined Events — Kindora",
};

export default function JoinedEventsPage() {
  return (
    <ProtectedRoute>
      <JoinedEventsClient />
    </ProtectedRoute>
  );
}
