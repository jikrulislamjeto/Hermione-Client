import type { Metadata } from "next";
import { UpcomingEventsClient } from "@/components/events/upcoming-events-client";

export const metadata: Metadata = {
  title: "Upcoming Events — Kindora",
};

export default function UpcomingEventsPage() {
  return <UpcomingEventsClient />;
}
