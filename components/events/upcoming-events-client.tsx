"use client";

import * as React from "react";
import { CalendarSearch, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { eventsApi } from "@/lib/api";
import type { KindoraEvent } from "@/lib/types";
import { EVENT_TYPES } from "@/lib/types";
import { EventCard } from "@/components/event-card";
import { EventGridSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export function UpcomingEventsClient() {
  const [events, setEvents] = React.useState<KindoraEvent[]>([]);
  const [search, setSearch] = React.useState("");
  const [eventType, setEventType] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const requestId = React.useRef(0);

  React.useEffect(() => {
    const currentRequest = ++requestId.current;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      eventsApi
        .list({ search: search.trim() || undefined, type: eventType || undefined })
        .then((data) => {
          if (currentRequest === requestId.current) setEvents(data);
        })
        .catch((err: Error) => {
          if (currentRequest === requestId.current) {
            setError(err.message || "Unable to load events.");
          }
        })
        .finally(() => {
          if (currentRequest === requestId.current) setLoading(false);
        });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [search, eventType, reloadKey]);

  const hasFilters = Boolean(search.trim() || eventType);

  return (
    <div>
      <div className="border-b border-border bg-secondary/35">
        <div className="section-container py-12 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Get involved
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Upcoming Events
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Browse community service events happening soon. Every event is created by a
            Kindora community member and open to volunteers.
          </p>
        </div>
      </div>

      <div className="section-container py-10">
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title, location, or description"
              aria-label="Search events"
              className="input-base pl-9"
            />
          </div>
          <div className="relative sm:w-56">
            <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <select
              value={eventType}
              onChange={(event) => setEventType(event.target.value)}
              aria-label="Filter by event type"
              className="input-base appearance-none pl-9"
            >
              <option value="">All event types</option>
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearch("");
                setEventType("");
              }}
            >
              Clear filters
            </Button>
          ) : null}
        </div>

        {!loading && !error ? (
          <p className="mb-4 text-sm text-muted-foreground">
            {events.length} upcoming event{events.length === 1 ? "" : "s"}
            {hasFilters ? " matching your filters" : ""}
          </p>
        ) : null}

        {loading ? (
          <EventGridSkeleton count={6} />
        ) : error ? (
          <EmptyState
            title="Could not load events"
            description={error}
            icon={<CalendarSearch className="size-5" aria-hidden="true" />}
            action={
              <Button variant="outline" onClick={() => setReloadKey((key) => key + 1)}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            }
          />
        ) : events.length === 0 ? (
          <EmptyState
            title={hasFilters ? "No events match your filters" : "No upcoming events yet"}
            description={
              hasFilters
                ? "Try a different keyword or event type, or clear the filters to see everything."
                : "There are no upcoming community events right now. Check back soon or create one yourself."
            }
            action={
              hasFilters ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setEventType("");
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
