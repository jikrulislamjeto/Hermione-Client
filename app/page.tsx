import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  HeartHandshake,
  ListChecks,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EventImage } from "@/components/event-image";
import { RecentEvents } from "@/components/events/recent-events";
import { NewsletterForm } from "@/components/newsletter-form";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: CalendarHeart,
    title: "Create local events",
    description:
      "Organize cleanups, plantation drives, donation campaigns, and neighborhood improvements in minutes.",
  },
  {
    icon: UsersRound,
    title: "Join with one click",
    description:
      "Discover upcoming drives near you, join as a volunteer, and see who else is showing up.",
  },
  {
    icon: ListChecks,
    title: "Manage your impact",
    description:
      "Track the events you organize and the causes you have joined from one simple dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by design",
    description:
      "Protected accounts and verified server requests keep your events and profile safe.",
  },
];

const gallery = [
  {
    src: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80",
    caption: "Community volunteers packing winter supplies",
  },
  {
    src: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=900&q=80",
    caption: "Tree plantation drive in the neighborhood",
  },
  {
    src: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=80",
    caption: "Donation drive for local families",
  },
  {
    src: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80",
    caption: "Volunteers team up for a river cleanup",
  },
  {
    src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
    caption: "Food distribution among children",
  },
  {
    src: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=900&q=80",
    caption: "Neighbors working together for a cleaner street",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-secondary/70 via-background to-background">
        <div className="section-container grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Community-powered social impact
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Small actions,{" "}
              <span className="text-primary">meaningful change.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Kindora connects neighbors with local social development events — from winter
              clothes distribution to tree plantation campaigns. Discover a cause, lend a hand,
              and watch your community grow stronger.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/upcoming-events"
                className={cn(buttonVariants({ variant: "default", size: "lg" }), "h-11 px-6 text-sm")}
              >
                Explore upcoming events
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/create-event"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-6 text-sm")}
              >
                Organize an event
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <HeartHandshake className="size-4 text-primary" aria-hidden="true" />
                Built for local communities
              </span>
              <span className="inline-flex items-center gap-2">
                <UsersRound className="size-4 text-primary" aria-hidden="true" />
                Volunteers, organizers, neighbors
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
              <EventImage
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80"
                alt="Volunteers preparing donation boxes for a community drive"
                aspectClassName="aspect-[4/3]"
              />
            </div>
            <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-border bg-card/95 p-4 shadow-lg backdrop-blur sm:left-6 sm:right-auto sm:w-72">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                This week&apos;s idea
              </p>
              <p className="mt-1 text-sm font-medium leading-snug">
                Start a winter clothes drive in your neighborhood and invite your neighbors to join.
              </p>
            </div>
          </div>
        </div>
      </section>

      <RecentEvents />

      <section className="border-y border-border bg-secondary/35 py-16 sm:py-20">
        <div className="section-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Why Kindora
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Everything a community needs to organize good
            </h2>
            <p className="mt-3 text-muted-foreground">
              Simple tools for real-world service. No clutter, just the things that help people
              show up and make a difference.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-container py-16 sm:py-20">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Community gallery
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Moments that brought neighbors together
          </h2>
          <p className="mt-3 text-muted-foreground">
            A glimpse of the kind of work Kindora events are made of.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((item) => (
            <figure
              key={item.src}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <EventImage src={item.src} alt={item.caption} aspectClassName="aspect-[4/3]" />
              <figcaption className="px-4 py-3 text-sm font-medium text-muted-foreground">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section-container pb-20">
        <div className="overflow-hidden rounded-3xl border border-primary/20 bg-primary px-6 py-12 text-primary-foreground shadow-lg sm:px-12">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-foreground/80">
                Stay in the loop
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl">
                Get new volunteer opportunities in your inbox
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-primary-foreground/85">
                Join the Kindora newsletter for stories, event highlights, and ways to get
                involved in your neighborhood.
              </p>
            </div>
            <div className="lg:justify-self-end">
              <NewsletterForm />
              <p className="mt-3 text-xs text-primary-foreground/75">
                No spam, ever. Unsubscribe whenever you like.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
