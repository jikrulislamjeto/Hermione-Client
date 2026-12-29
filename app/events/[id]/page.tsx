import type { Metadata } from "next";
import { EventDetailsView } from "@/components/events/event-details-view";

export const metadata: Metadata = {
  title: "Event Details — Kindora",
};

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventDetailsView eventId={id} />;
}
