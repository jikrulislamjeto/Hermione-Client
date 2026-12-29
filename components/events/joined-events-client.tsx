"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarHeart, ClipboardList, RefreshCw } from "lucide-react";
import { joinedEventsApi } from "@/lib/api";
import type { KindoraEvent } from "@/lib/types";
import { EventCard } from "@/components/event-card";
import { EventGridSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function JoinedEventsClient() {
  const [events, setEvents] = React.useState<KindoraEvent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    joinedEventsApi
      .list()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || "Unable to load your joined events.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div className="section-container py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Your volunteer journey
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Joined Events</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          All the community events you have signed up to join, sorted by event date.
        </p>
      </div>

      {loading ? (
        <EventGridSkeleton count={3} />
      ) : error ? (
        <EmptyState
          title="Could not load your joined events"
          description={error}
          icon={<ClipboardList className="size-5" aria-hidden="true" />}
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
          title="You haven't joined any events yet"
          description="Explore upcoming community drives and sign up to make a difference."
          icon={<CalendarHeart className="size-5" aria-hidden="true" />}
          action={
            <Link href="/upcoming-events" className={cn(buttonVariants({ variant: "default" }))}>
              Explore upcoming events
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} joinedAt={event.joinedAt} />
          ))}
        </div>
      )}
    </div>
  );
}
