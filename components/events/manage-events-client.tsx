"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarX2,
  Eye,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { eventsApi } from "@/lib/api";
import type { EventInput, KindoraEvent } from "@/lib/types";
import { EventImage } from "@/components/event-image";
import { EventGridSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EventForm } from "@/components/events/event-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { formatEventDate, isPastEvent } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ManageEventsClient() {
  const { success, error } = useToast();
  const [events, setEvents] = React.useState<KindoraEvent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const [editTarget, setEditTarget] = React.useState<KindoraEvent | null>(null);
  const [updating, setUpdating] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<KindoraEvent | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    eventsApi
      .list({ mine: true })
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setLoadError(err.message || "Unable to load your events.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleUpdate(input: EventInput) {
    if (!editTarget) return;
    setUpdating(true);
    try {
      const result = await eventsApi.update(editTarget.id, input);
      success("Event updated", result.message || "Your changes have been saved.");
      setEditTarget(null);
      setReloadKey((key) => key + 1);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const result = await eventsApi.remove(deleteTarget.id);
      success("Event deleted", result.message || "The event has been removed.");
      setDeleteTarget(null);
      setReloadKey((key) => key + 1);
    } catch {
      error("Delete failed", "We could not delete this event. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="section-container py-10 sm:py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Organizer dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Manage Events</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            View, update, and remove the events you have created.
          </p>
        </div>
        <Link
          href="/create-event"
          className={cn(buttonVariants({ variant: "default" }), "h-10 px-4")}
        >
          <Plus className="size-4" aria-hidden="true" />
          Create Event
        </Link>
      </div>

      {loading ? (
        <EventGridSkeleton count={3} />
      ) : loadError ? (
        <EmptyState
          title="Could not load your events"
          description={loadError}
          icon={<CalendarX2 className="size-5" aria-hidden="true" />}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setLoading(true);
                setLoadError(null);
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
          title="You haven't created any events yet"
          description="Organize your first community service event and invite volunteers to join."
          icon={<CalendarClock className="size-5" aria-hidden="true" />}
          action={
            <Link href="/create-event" className={cn(buttonVariants({ variant: "default" }))}>
              <Plus className="size-4" aria-hidden="true" />
              Create your first event
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {events.map((event) => {
            const past = isPastEvent(event.eventDate);
            return (
              <article
                key={event.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:flex-row"
              >
                <div className="sm:w-48 sm:shrink-0">
                  <EventImage
                    src={event.thumbnail}
                    alt={event.title}
                    className="h-full"
                    aspectClassName="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-48"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                      {event.eventType}
                    </span>
                    {past ? (
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                        Past
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-3 line-clamp-2 text-lg font-semibold">{event.title}</h2>
                  <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                    <p className="flex items-start gap-2">
                      <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      {formatEventDate(event.eventDate)}
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="line-clamp-1">{event.location}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      {event.participantCount} participant{event.participantCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <Link
                      href={`/events/${event.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      <Eye className="size-4" aria-hidden="true" />
                      View
                    </Link>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditTarget(event)}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteTarget(event)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editTarget ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:py-10">
          <button
            type="button"
            aria-label="Close edit dialog"
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => !updating && setEditTarget(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-event-title"
            className="relative w-full max-w-2xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="edit-event-title" className="text-xl font-semibold">
                  Update Event
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Make changes to your event details and save.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !updating && setEditTarget(null)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
            <EventForm
              initial={{
                title: editTarget.title,
                description: editTarget.description,
                eventType: editTarget.eventType,
                thumbnail: editTarget.thumbnail,
                location: editTarget.location,
                eventDate: editTarget.eventDate,
              }}
              submitLabel="Save changes"
              submitting={updating}
              onSubmit={handleUpdate}
              onCancel={() => !updating && setEditTarget(null)}
            />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this event?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" and all its participant records will be permanently removed. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete event"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
