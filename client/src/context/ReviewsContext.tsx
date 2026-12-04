/**
 * Reviews Context
 *
 * Manages customer reviews list and submission via Fastify backend API,
 * with fallback to placeholder data if backend is offline.
 */
import React, { createContext, useContext, useEffect, useState } from "react";
import { FALLBACK_REVIEWS } from "../data/placeholders";
import { createReview, fetchReviews } from "../services/api";
import { Review } from "../types";

interface ReviewsContextType {
  reviews: Review[];
  loading: boolean;
  addReview: (payload: { name: string; rating: number; comment: string }) => Promise<void>;
}

const ReviewsContext = createContext<ReviewsContextType | undefined>(undefined);

export const ReviewsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchReviews()
      .then((data) => {
        if (active) setReviews(data);
      })
      .catch(() => {
        if (active) setReviews(FALLBACK_REVIEWS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  /** Submit a new customer review */
  const addReview = async (payload: {
    name: string;
    rating: number;
    comment: string;
  }) => {
    try {
      const created = await createReview(payload);
      setReviews((prev) => [created, ...prev]);
    } catch {
      // Optimistic local fallback if backend is offline
      const localReview: Review = {
        id: Date.now(),
        ...payload,
        createdAt: new Date().toISOString(),
      };
      setReviews((prev) => [localReview, ...prev]);
    }
  };

  return (
    <ReviewsContext.Provider value={{ reviews, loading, addReview }}>
      {children}
    </ReviewsContext.Provider>
  );
};

/** Hook to consume ReviewsContext */
export function useReviews(): ReviewsContextType {
  const ctx = useContext(ReviewsContext);
  if (!ctx) {
    throw new Error("useReviews must be used within a ReviewsProvider");
  }
  return ctx;
}
