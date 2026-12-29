export const EVENT_TYPES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Blood Donation",
  "Food Distribution",
  "Neighborhood Improvement",
  "Education",
  "Other",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface KindoraUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt?: string | null;
}

export interface KindoraEvent {
  id: string;
  title: string;
  description: string;
  eventType: string;
  thumbnail: string;
  location: string;
  eventDate: string;
  creatorId: string;
  creatorName: string;
  creatorEmail: string;
  creatorImage: string | null;
  participantCount: number;
  createdAt?: string;
  updatedAt?: string;
  joinedAt?: string | null;
}

export interface EventParticipant {
  userId: string;
  name: string;
  image: string | null;
  joinedAt: string;
}

export interface EventDetailsResponse {
  event: KindoraEvent;
  participants: EventParticipant[];
  isJoined: boolean;
}

export interface EventInput {
  title: string;
  description: string;
  eventType: string;
  thumbnail: string;
  location: string;
  eventDate: string;
}
