"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus } from "lucide-react";
import { eventsApi } from "@/lib/api";
import { EventForm } from "@/components/events/event-form";
import { useToast } from "@/components/toast-provider";

export function CreateEventClient() {
  const router = useRouter();
  const { success } = useToast();
  const [submitting, setSubmitting] = React.useState(false);

  async function handleCreate(input: Parameters<typeof eventsApi.create>[0]) {
    setSubmitting(true);
    try {
      const result = await eventsApi.create(input);
      success("Event created!", result.message || "Your event is now live on Kindora.");
      router.push("/upcoming-events");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="section-container py-10 sm:py-14">
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <CalendarPlus className="size-3.5" aria-hidden="true" />
          Organize an event
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Create Event</h1>
        <p className="mt-2 text-muted-foreground">
          Share the details of your community service event. Once published, it will appear on
          the Upcoming Events page and volunteers can join.
        </p>
      </div>
      <div className="card-surface max-w-3xl p-6 sm:p-8">
        <EventForm submitLabel="Create Event" submitting={submitting} onSubmit={handleCreate} />
      </div>
    </div>
  );
}
