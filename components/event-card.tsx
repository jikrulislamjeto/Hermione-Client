import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import type { KindoraEvent } from "@/lib/types";
import { EventImage } from "@/components/event-image";
import { buttonVariants } from "@/components/ui/button";
import { formatEventDate, isPastEvent } from "@/lib/format";
import { cn } from "@/lib/utils";

export function EventCard({
  event,
  joinedAt,
}: {
  event: KindoraEvent;
  joinedAt?: string | null;
}) {
  const past = isPastEvent(event.eventDate);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative">
        <EventImage src={event.thumbnail} alt={event.title} />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
            {event.eventType}
          </span>
          {past ? (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground shadow-sm">
              Past
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug">{event.title}</h3>

        <div className="mt-3 space-y-2 text-sm text-muted-foreground">
          <p className="flex items-start gap-2">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{formatEventDate(event.eventDate)}</span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="line-clamp-1">{event.location}</span>
          </p>
          <p className="flex items-start gap-2">
            <Users className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {event.participantCount > 0
                ? `${event.participantCount} volunteer${event.participantCount === 1 ? "" : "s"} joined`
                : "Be the first to join"}
            </span>
          </p>
          {joinedAt ? (
            <p className="text-xs text-muted-foreground">
              You joined on {formatEventDate(joinedAt)}
            </p>
          ) : null}
        </div>

        <div className="mt-auto pt-5">
          <Link
            href={`/events/${event.id}`}
            className={cn(buttonVariants({ variant: "outline", size: "default" }), "w-full")}
          >
            View Event
          </Link>
        </div>
      </div>
    </article>
  );
}
