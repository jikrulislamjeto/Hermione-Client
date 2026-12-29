"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Tag,
  Users,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { ApiError, eventsApi } from "@/lib/api";
import type { EventDetailsResponse } from "@/lib/types";
import { EventImage } from "@/components/event-image";
import { EventDetailsSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { UserAvatar } from "@/components/user-avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";
import { formatEventDate, isPastEvent } from "@/lib/format";

export function EventDetailsView({ eventId }: { eventId: string }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const { success, error, info } = useToast();
  const [details, setDetails] = React.useState<EventDetailsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [notFound, setNotFound] = React.useState(false);
  const [joining, setJoining] = React.useState(false);
  const [reloadKey, setReloadKey] = React.useState(0);

  const sessionUserId = session?.user?.id;

  React.useEffect(() => {
    let cancelled = false;
    eventsApi
      .get(eventId)
      .then((data) => {
        if (cancelled) return;
        setDetails(data);
        setErrorMessage(null);
        setNotFound(false);
      })
      .catch((err: ApiError) => {
        if (cancelled) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setErrorMessage(err.message || "Unable to load this event.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [eventId, reloadKey, sessionPending, sessionUserId]);

  async function refreshDetails() {
    try {
      const data = await eventsApi.get(eventId);
      setDetails(data);
    } catch {
      // Keep the current details if a background refresh fails.
    }
  }

  async function handleJoin() {
    if (!session?.user) {
      info("Login required", "Please sign in to join this event.");
      router.push(`/login?redirect=${encodeURIComponent(`/events/${eventId}`)}`);
      return;
    }
    setJoining(true);
    try {
      const result = await eventsApi.join(eventId);
      success("You're in!", result.message || "You have joined this event.");
      await refreshDetails();
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.status === 409) {
        info("Already joined", apiError.message);
        await refreshDetails();
      } else if (apiError.status === 401) {
        error("Session expired", "Please sign in again to join this event.");
        router.push(`/login?redirect=${encodeURIComponent(`/events/${eventId}`)}`);
      } else {
        error("Could not join event", apiError.message || "Please try again.");
      }
    } finally {
      setJoining(false);
    }
  }

  if (loading) {
    return (
      <div className="section-container py-10 sm:py-14">
        <EventDetailsSkeleton />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="section-container py-16">
        <EmptyState
          title="Event not found"
          description="This event may have been removed, or the link might be incorrect."
          action={
            <Link href="/upcoming-events" className={buttonVariants({ variant: "default" })}>
              Browse upcoming events
            </Link>
          }
        />
      </div>
    );
  }

  if (errorMessage || !details) {
    return (
      <div className="section-container py-16">
        <EmptyState
          title="Could not load this event"
          description={errorMessage || "Something went wrong."}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setLoading(true);
                setNotFound(false);
                setErrorMessage(null);
                setReloadKey((key) => key + 1);
              }}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const { event, participants, isJoined } = details;
  const past = isPastEvent(event.eventDate);

  return (
    <div className="section-container py-8 sm:py-12">
      <Link
        href="/upcoming-events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to events
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <EventImage
              src={event.thumbnail}
              alt={event.title}
              aspectClassName="aspect-[16/9]"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Tag className="size-3.5" aria-hidden="true" />
              {event.eventType}
            </span>
            {past ? (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                Past event
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Upcoming
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {event.title}
          </h1>

          <div className="mt-5 grid gap-3 rounded-2xl border border-border bg-card p-5 text-sm sm:grid-cols-2">
            <p className="flex items-start gap-2.5">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Date &amp; time
                </span>
                {formatEventDate(event.eventDate)}
              </span>
            </p>
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Location
                </span>
                {event.location}
              </span>
            </p>
          </div>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </section>

          <section className="mt-8 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Organizer</h2>
            <div className="mt-4 flex items-center gap-3">
              <UserAvatar
                name={event.creatorName}
                image={event.creatorImage}
                className="size-11 text-sm"
              />
              <div>
                <p className="text-sm font-semibold">{event.creatorName}</p>
                {event.creatorEmail ? (
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Mail className="size-3.5" aria-hidden="true" />
                    {event.creatorEmail}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold">Participants</h2>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Users className="size-4" aria-hidden="true" />
                {participants.length} joined
              </span>
            </div>
            {participants.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-border bg-card/60 p-5 text-sm text-muted-foreground">
                No one has joined yet. Be the first volunteer to sign up!
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                {participants.map((participant) => (
                  <li key={participant.userId} className="flex items-center justify-between gap-3 p-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={participant.name} image={participant.image} />
                      <div>
                        <p className="text-sm font-medium">{participant.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Joined {formatEventDate(participant.joinedAt)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm font-semibold text-primary">Make an impact</p>
            <h2 className="mt-1 text-xl font-bold">Join this event</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {past
                ? "This event has already taken place."
                : "Sign up as a volunteer and receive event updates from the organizer."}
            </p>

            <div className="mt-5 space-y-3 text-sm">
              <p className="flex items-center gap-2 text-muted-foreground">
                <Clock className="size-4 text-primary" aria-hidden="true" />
                {formatEventDate(event.eventDate)}
              </p>
              <p className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                {event.location}
              </p>
            </div>

            <div className="mt-6">
              {past ? (
                <Button disabled className="h-11 w-full">
                  Event has ended
                </Button>
              ) : isJoined ? (
                <Button disabled variant="secondary" className="h-11 w-full">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  You&apos;ve joined this event
                </Button>
              ) : (
                <Button
                  onClick={handleJoin}
                  disabled={joining}
                  className="h-11 w-full"
                >
                  {joining ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {joining ? "Joining..." : session?.user ? "Join Event" : "Login to Join"}
                </Button>
              )}
            </div>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              {event.participantCount > 0
                ? `${event.participantCount} volunteer${event.participantCount === 1 ? "" : "s"} already joined`
                : "Be the first volunteer to join"}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
