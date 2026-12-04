/**
 * ReviewForm Component
 *
 * Interactive form allowing customers to submit a name, 1-5 star rating,
 * and written experience.
 */
import React, { useState } from "react";
import { Star } from "lucide-react";
import { useReviews } from "../../context/ReviewsContext";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

export const ReviewForm: React.FC = () => {
  const { addReview } = useReviews();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setSubmitting(true);
    await addReview({ name: name.trim(), rating, comment: comment.trim() });
    setSubmitting(false);
    setSubmitted(true);
    setName("");
    setRating(5);
    setComment("");
    setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <Card className="p-6 bg-pastel-pink/50 border-blush/60">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Dejanos tu Opinión
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="review-name">Tu Nombre</Label>
          <Input
            id="review-name"
            placeholder="Ej: María Laura"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1.5"
          />
        </div>

        {/* Interactive Star Selector */}
        <div>
          <Label>Calificación</Label>
          <div className="flex items-center gap-1.5 mt-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`${star} estrellas`}
                className="p-0.5 transition-transform hover:scale-110"
              >
                <Star
                  size={22}
                  className={
                    star <= (hoverRating || rating)
                      ? "fill-gold text-gold"
                      : "text-gray-300"
                  }
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="review-comment">Tu Experiencia</Label>
          <Textarea
            id="review-comment"
            placeholder="Contanos qué te pareció nuestra pastelería..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            className="mt-1.5"
          />
        </div>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? "Enviando..." : "Publicar Reseña"}
        </Button>

        {submitted && (
          <p className="text-xs text-green-700 font-medium text-center">
            ¡Gracias por compartir tu experiencia!
          </p>
        )}
      </form>
    </Card>
  );
};
