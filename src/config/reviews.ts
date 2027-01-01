/**
 * Guest reviews. Only ones tied to a real booking are shown, and the average
 * appears from the fifth review on. The owner adds them in /admin/reviews.
 */

import { z } from "zod";

export const REVIEWS_KEY = "reviews";

export const reviewsSchema = z.array(
  z.object({
    id: z.string(),
    bookingRef: z.string(),
    rating: z.number().int().min(1).max(5),
    /** In the language the guest wrote it in. */
    body: z.string(),
    locale: z.enum(["en", "ru", "ka"]),
    authorFirstName: z.string(),
    authorOrigin: z.string().optional(),
    travelDate: z.string(),
    publishedAt: z.string(),
  }),
);

export type Review = z.infer<typeof reviewsSchema>[number];

export const MINIMUM_REVIEWS_FOR_AGGREGATE = 5;

export function aggregateRating(reviews: Review[]): { value: number; count: number } | null {
  if (reviews.length < MINIMUM_REVIEWS_FOR_AGGREGATE) return null;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return { value: Math.round((sum / reviews.length) * 10) / 10, count: reviews.length };
}
