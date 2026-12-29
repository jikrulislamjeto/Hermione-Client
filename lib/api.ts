import type {
  EventDetailsResponse,
  EventInput,
  KindoraEvent,
  KindoraUser,
} from "./types";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let cachedToken: { token: string; expiresAt: number } | null = null;

function decodeExpiry(token: string): number {
  try {
    const payload = token.split(".")[1];
    if (!payload) return Date.now() + 50 * 60 * 1000;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(normalized));
    return typeof decoded.exp === "number" ? decoded.exp * 1000 : Date.now() + 50 * 60 * 1000;
  } catch {
    return Date.now() + 50 * 60 * 1000;
  }
}

export function clearTokenCache() {
  cachedToken = null;
}

export async function getJwtToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt - 30_000 > Date.now()) {
    return cachedToken.token;
  }

  try {
    const response = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      cachedToken = null;
      return null;
    }
    const data = (await response.json()) as { token?: string };
    if (!data.token) {
      cachedToken = null;
      return null;
    }
    cachedToken = { token: data.token, expiresAt: decodeExpiry(data.token) };
    return data.token;
  } catch {
    cachedToken = null;
    return null;
  }
}

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const { body, auth = false, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);
  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await getJwtToken();
    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  let response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  if (response.status === 401 && auth) {
    clearTokenCache();
    const refreshedToken = await getJwtToken(true);
    if (refreshedToken) {
      requestHeaders.set("Authorization", `Bearer ${refreshedToken}`);
      response = await fetch(`${API_URL}${path}`, {
        ...rest,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: "no-store",
      });
    }
  }

  let data: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const payload = (data ?? {}) as { message?: string; errors?: Record<string, string> };
    throw new ApiError(
      payload.message || "Request failed. Please try again.",
      response.status,
      payload.errors
    );
  }

  return data as T;
}

export const eventsApi = {
  recent: () => apiFetch<KindoraEvent[]>("/api/events/recent"),
  list: (params?: { search?: string; type?: string; mine?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.type) query.set("type", params.type);
    if (params?.mine) query.set("mine", "true");
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return apiFetch<KindoraEvent[]>(`/api/events${suffix}`, { auth: Boolean(params?.mine) });
  },
  get: (id: string) => apiFetch<EventDetailsResponse>(`/api/events/${id}`, { auth: true }),
  create: (input: EventInput) =>
    apiFetch<{ message: string; event: KindoraEvent }>("/api/events", {
      method: "POST",
      body: input,
      auth: true,
    }),
  update: (id: string, input: Partial<EventInput>) =>
    apiFetch<{ message: string; event: KindoraEvent }>(`/api/events/${id}`, {
      method: "PATCH",
      body: input,
      auth: true,
    }),
  remove: (id: string) =>
    apiFetch<{ message: string }>(`/api/events/${id}`, {
      method: "DELETE",
      auth: true,
    }),
  join: (id: string) =>
    apiFetch<{ message: string; participantCount: number }>(`/api/events/${id}/join`, {
      method: "POST",
      auth: true,
    }),
};

export const joinedEventsApi = {
  list: () => apiFetch<KindoraEvent[]>("/api/joined-events", { auth: true }),
};

export const usersApi = {
  me: () => apiFetch<{ user: KindoraUser }>("/api/users/me", { auth: true }),
  updateMe: (input: { name?: string; image?: string | null }) =>
    apiFetch<{ message: string; user: KindoraUser }>("/api/users/me", {
      method: "PATCH",
      body: input,
      auth: true,
    }),
};
