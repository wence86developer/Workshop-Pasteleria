/**
 * ReviewCard Component
 *
 * Displays a single customer review with star rating, date, quote, and author.
 */
import React from "react";
import { Star } from "lucide-react";
import { Review } from "../../types";
import { Card, CardContent } from "../ui/card";

interface ReviewCardProps {
  review: Review;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const formattedDate = new Date(review.createdAt).toLocaleDateString("es-AR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <Card className="p-6 bg-white card-hover-lift flex flex-col justify-between h-full">
      <CardContent className="p-0">
        {/* Star Rating + Date */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1" aria-label={`${review.rating} de 5 estrellas`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={16}
                className={
                  star <= review.rating
                    ? "fill-gold text-gold"
                    : "text-gray-300"
                }
              />
            ))}
          </div>
          <span className="text-xs text-gray-400">{formattedDate}</span>
        </div>

        {/* Comment */}
        <p className="text-sm text-gray-700 leading-relaxed italic mb-4">
          &ldquo;{review.comment}&rdquo;
        </p>
      </CardContent>

      {/* Author */}
      <p className="text-sm font-semibold text-gold-dark">— {review.name}</p>
    </Card>
  );
};
