/**
 * ReviewsSection Component
 *
 * Interactive section displaying customer testimonials alongside a form
 * for visitors to submit their own reviews.
 */
import React from "react";
import { useReviews } from "../../context/ReviewsContext";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { ReviewCard } from "./ReviewCard";
import { ReviewForm } from "./ReviewForm";

export const ReviewsSection: React.FC = () => {
  const { reviews } = useReviews();
  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  return (
    <section id="reviews" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Testimonios
          </p>
          <h2
            ref={titleRef}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3"
          >
            Lo Que Dicen Nuestros Clientes
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
            La confianza y satisfacción de quienes nos eligen es nuestro mayor orgullo.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Review Submission Form */}
          <div className="lg:col-span-1">
            <ReviewForm />
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
