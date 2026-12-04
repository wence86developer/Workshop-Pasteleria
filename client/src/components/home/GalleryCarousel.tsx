/**
 * GalleryCarousel Component
 *
 * Embla-powered horizontal carousel displaying filtered gallery images
 * with previous/next navigation controls.
 */
import React, { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GalleryImage } from "../../types";
import { ImageCard } from "./ImageCard";

interface GalleryCarouselProps {
  images: GalleryImage[];
  likedIds: number[];
  onToggleLike: (id: number) => void;
}

export const GalleryCarousel: React.FC<GalleryCarouselProps> = ({
  images,
  likedIds,
  onToggleLike,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: images.length > 3,
    slidesToScroll: 1,
  });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (images.length === 0) {
    return (
      <p className="text-center text-gray-500 py-10">
        No hay imágenes en esta categoría aún. ¡Sé la primera persona en subir una!
      </p>
    );
  }

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-4">
          {images.map((image) => (
            <div
              key={image.id}
              className="pl-4 flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
            >
              <ImageCard
                image={image}
                isLiked={likedIds.includes(image.id)}
                onToggleLike={onToggleLike}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Previous / Next Carousel Arrows */}
      {images.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            aria-label="Imagen anterior"
            className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-lg bg-white/95 text-gray-700 shadow-lg border border-blush/40 hover:bg-rose hover:text-white transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={scrollNext}
            aria-label="Siguiente imagen"
            className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-lg bg-white/95 text-gray-700 shadow-lg border border-blush/40 hover:bg-rose hover:text-white transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}
    </div>
  );
};
