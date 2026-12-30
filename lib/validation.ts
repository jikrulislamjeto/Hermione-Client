import type { EventInput } from "./types";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidLocalEventImagePath(value: string) {
  const path = value.trim();
  if (!path.startsWith("/events/") || path.length <= "/events/".length) return false;
  if (path.includes("..") || path.includes("\\") || path.includes("//")) return false;
  if (/[?#]/.test(path)) return false;
  return /^\/events\/[A-Za-z0-9._~/-]+$/.test(path) && !path.endsWith("/");
}

export function isValidThumbnail(value: string) {
  return isValidHttpUrl(value) || isValidLocalEventImagePath(value);
}

export type FieldErrors = Record<string, string>;

export function validatePassword(password: string) {
  if (!password) return "Password is required.";
  if (password.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  if (password.length > 128) return "Password cannot exceed 128 characters.";
  return null;
}

export function validateLoginForm(input: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_REGEX.test(input.email.trim())) errors.email = "Enter a valid email address.";
  if (!input.password) errors.password = "Password is required.";
  return errors;
}

export function validateRegisterForm(input: {
  name: string;
  email: string;
  photoURL: string;
  password: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
  if (!input.email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_REGEX.test(input.email.trim())) errors.email = "Enter a valid email address.";
  if (input.photoURL.trim() && !isValidHttpUrl(input.photoURL))
    errors.photoURL = "Photo URL must be a valid http(s) link.";
  const passwordError = validatePassword(input.password);
  if (passwordError) errors.password = passwordError;
  return errors;
}

export function validateEventForm(input: EventInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.title.trim().length < 3) errors.title = "Title must be at least 3 characters.";
  if (input.description.trim().length < 10)
    errors.description = "Description must be at least 10 characters.";
  if (!input.eventType) errors.eventType = "Please select an event type.";
  if (!input.thumbnail.trim()) errors.thumbnail = "Thumbnail image URL or path is required.";
  else if (!isValidThumbnail(input.thumbnail))
    errors.thumbnail =
      "Thumbnail must be a valid http(s) URL or a local /events/ image path.";
  if (input.location.trim().length < 2) errors.location = "Location is required.";
  if (!input.eventDate) {
    errors.eventDate = "Event date is required.";
  } else {
    const date = new Date(input.eventDate);
    if (Number.isNaN(date.getTime())) errors.eventDate = "Enter a valid date.";
    else if (date.getTime() <= Date.now()) errors.eventDate = "Event date must be in the future.";
  }
  return errors;
}

export function validateProfileForm(input: { name: string; image: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
  if (input.image.trim() && !isValidHttpUrl(input.image))
    errors.image = "Profile image must be a valid http(s) URL.";
  return errors;
}

export function hasErrors(errors: FieldErrors) {
  return Object.keys(errors).length > 0;
}
