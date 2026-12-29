"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarX2, RefreshCw } from "lucide-react";
import { eventsApi } from "@/lib/api";
import type { KindoraEvent } from "@/lib/types";
import { EventCard } from "@/components/event-card";
import { EventGridSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export function RecentEvents() {
  const [events, setEvents] = React.useState<KindoraEvent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    eventsApi
      .recent()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || "Unable to load upcoming events.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <section className="section-container py-16 sm:py-20">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            On the calendar
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Recent upcoming events
          </h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            The next six opportunities to show up for your community.
          </p>
        </div>
        <Link
          href="/upcoming-events"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          View all events
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <EventGridSkeleton count={6} />
      ) : error ? (
        <EmptyState
          title="Could not load upcoming events"
          description={error}
          icon={<CalendarX2 className="size-5" aria-hidden="true" />}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setLoading(true);
                setError(null);
                setReloadKey((key) => key + 1);
              }}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          }
        />
      ) : events.length === 0 ? (
        <EmptyState
          title="No upcoming events yet"
          description="Be the first to organize a community drive. Your event will appear right here."
          action={
            <Link href="/create-event" className="text-sm font-semibold text-primary hover:underline">
              Create an event
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  );
}
