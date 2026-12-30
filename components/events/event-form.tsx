"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { EVENT_TYPES, type EventInput } from "@/lib/types";
import { ApiError } from "@/lib/api";
import {
  hasErrors,
  validateEventForm,
  type FieldErrors,
} from "@/lib/validation";
import { toDateTimeLocalValue, toIsoFromLocalInput } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast-provider";

export function EventForm({
  initial,
  submitLabel = "Create Event",
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<EventInput>;
  submitLabel?: string;
  submitting: boolean;
  onSubmit: (input: EventInput) => Promise<void> | void;
  onCancel?: () => void;
}) {
  const { error } = useToast();
  const [form, setForm] = React.useState<EventInput>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    eventType: initial?.eventType ?? "",
    thumbnail: initial?.thumbnail ?? "",
    location: initial?.location ?? "",
    eventDate: toDateTimeLocalValue(initial?.eventDate),
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});

  function updateField(field: keyof EventInput, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateEventForm(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      error("Check the event details", "Please fix the highlighted fields and try again.");
      return;
    }

    const payload: EventInput = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      thumbnail: form.thumbnail.trim(),
      location: form.location.trim(),
      eventDate: toIsoFromLocalInput(form.eventDate),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const apiError = err as ApiError;
      if (apiError.errors) {
        setErrors(apiError.errors);
      }
      error("Could not save event", apiError.message || "Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="event-title" className="label-base">
          Title
        </label>
        <input
          id="event-title"
          type="text"
          value={form.title}
          onChange={(event) => updateField("title", event.target.value)}
          placeholder="Winter Clothes Distribution — Mirpur 10"
          className="input-base"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title ? <p className="field-error">{errors.title}</p> : null}
      </div>

      <div>
        <label htmlFor="event-description" className="label-base">
          Description
        </label>
        <textarea
          id="event-description"
          rows={4}
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          placeholder="What will volunteers do? Who will the event support? What should people bring?"
          className="input-base min-h-28 resize-y py-2"
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description ? <p className="field-error">{errors.description}</p> : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="event-type" className="label-base">
            Event type
          </label>
          <select
            id="event-type"
            value={form.eventType}
            onChange={(event) => updateField("eventType", event.target.value)}
            className="input-base appearance-none"
            aria-invalid={Boolean(errors.eventType)}
          >
            <option value="">Select event type</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.eventType ? <p className="field-error">{errors.eventType}</p> : null}
        </div>

        <div>
          <label htmlFor="event-date" className="label-base">
            Event date &amp; time
          </label>
          <input
            id="event-date"
            type="datetime-local"
            value={form.eventDate}
            onChange={(event) => updateField("eventDate", event.target.value)}
            className="input-base"
            aria-invalid={Boolean(errors.eventDate)}
          />
          {errors.eventDate ? (
            <p className="field-error">{errors.eventDate}</p>
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Must be a future date and time.
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="event-location" className="label-base">
          Location
        </label>
        <input
          id="event-location"
          type="text"
          value={form.location}
          onChange={(event) => updateField("location", event.target.value)}
          placeholder="Mirpur 10, Dhaka"
          className="input-base"
          aria-invalid={Boolean(errors.location)}
        />
        {errors.location ? <p className="field-error">{errors.location}</p> : null}
      </div>

      <div>
        <label htmlFor="event-thumbnail" className="label-base">
          Thumbnail image URL or path
        </label>
        <input
          id="event-thumbnail"
          type="text"
          value={form.thumbnail}
          onChange={(event) => updateField("thumbnail", event.target.value)}
          placeholder="https://images.example.com/event.jpg or /events/event.png"
          className="input-base"
          aria-invalid={Boolean(errors.thumbnail)}
        />
        {errors.thumbnail ? (
          <p className="field-error">{errors.thumbnail}</p>
        ) : (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Use an http(s) image URL or a local path like /events/event.png.
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={submitting} className="sm:min-w-40">
          {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {submitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
