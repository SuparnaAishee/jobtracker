import { apiFetch } from './client';

export interface PublicReview {
  id: string;
  name: string;
  role: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PublicReviews {
  averageRating: number;
  count: number;
  /** Approved reviews per star level: index 0 is 1 star, index 4 is 5 stars. */
  ratingCounts: number[];
  reviews: PublicReview[];
}

export interface ModerationReview extends PublicReview {
  isApproved: boolean;
  approvedAt: string | null;
}

export interface SubmitReviewRequest {
  name: string;
  role: string | null;
  rating: number;
  comment: string;
  /** Honeypot: always empty for people. */
  website: string;
}

export const listPublic = (limit = 12) => apiFetch<PublicReviews>(`/api/reviews?limit=${limit}`);

export const submit = (req: SubmitReviewRequest) =>
  apiFetch<void>('/api/reviews', { method: 'POST', body: JSON.stringify(req) });

export const moderationAccess = () => apiFetch<{ canModerate: boolean }>('/api/reviews/moderation/access');

export const listForModeration = () => apiFetch<ModerationReview[]>('/api/reviews/moderation');

export const approve = (id: string) =>
  apiFetch<ModerationReview>(`/api/reviews/${id}/approve`, { method: 'POST' });

export const hide = (id: string) => apiFetch<ModerationReview>(`/api/reviews/${id}/hide`, { method: 'POST' });

export const remove = (id: string) => apiFetch<void>(`/api/reviews/${id}`, { method: 'DELETE' });
