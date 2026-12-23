/**
 * GallerySection Component
 *
 * Showcases bakery creations (photos and videos) organized by categories
 * (Tortas, Cupcakes, Tartas, Mesas Dulces, Sándwiches Fríos).
 * Selecting a category updates the carousel.
 */
import React, { useState } from "react";
import { GALLERY_CATEGORIES } from "../../data/placeholders";
import { useLikes } from "../../context/LikesContext";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { GalleryCategory } from "../../types";
import { cn } from "../../lib/utils";
import { GalleryCarousel } from "./GalleryCarousel";

export const GallerySection: React.FC = () => {
  const { images, likedIds, toggleLike } = useLikes();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("cakes");

  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  const filteredImages = images.filter((img) => img.category === activeCategory);

  return (
    <section id="gallery" className="py-20 bg-pastel-pink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Nuestras Creaciones
          </p>
          <h2
            ref={titleRef}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
          >
            Galería de Sabores
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
            Explorá cada categoría, dale &ldquo;me gusta&rdquo; a tus postres favoritos
            y compartilos en redes sociales.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as GalleryCategory)}
              className={cn(
                "px-5 py-2 rounded-lg text-sm font-medium transition-all duration-300",
                activeCategory === cat.id
                  ? "bg-rose text-white shadow-md"
                  : "bg-white text-gray-700 border border-blush/50 hover:bg-blush/30"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Category Carousel */}
        <GalleryCarousel
          images={filteredImages}
          likedIds={likedIds}
          onToggleLike={toggleLike}
        />
      </div>
    </section>
  );
};
