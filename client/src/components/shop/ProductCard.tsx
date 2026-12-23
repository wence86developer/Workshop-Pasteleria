/**
 * ProductCard Component
 *
 * Displays an individual product in the Shop with:
 * - Single image or Embla sub-carousel when up to 2 images are configured
 * - Generalized fallback image resolution backed by `FALLBACK_PRODUCTS` in `data/placeholders.ts`
 * - Title & full, clearly visible description
 * - List of natural ingredients
 * - Price & Add to Cart button
 *
 * Image Storage Note:
 * - Uploaded product images live in `server/uploads/` (resolved via `resolveMediaUrl`
 *   to `http://localhost:4000/uploads/<filename>`).
 * - Static fallback images live in `client/public/img/` and are centralized in `placeholders.ts`.
 */
import React, { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ShoppingBag, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "../../types";
import { FALLBACK_PRODUCTS } from "../../data/placeholders";
import { useCart } from "../../context/CartContext";
import { resolveMediaUrl } from "../../services/adminApi";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

interface ProductCardProps {
  product: Product;
}

/**
 * Resolves the fallback image from `placeholders.ts` (`FALLBACK_PRODUCTS`)
 * by matching product ID first, then category, then the first fallback item.
 */
function getPlaceholderImage(product: Product): string {
  const byId = FALLBACK_PRODUCTS.find((p) => p.id === product.id);
  if (byId?.image) return byId.image;

  const byCategory = FALLBACK_PRODUCTS.find(
    (p) => p.category === product.category
  );
  if (byCategory?.image) return byCategory.image;

  return FALLBACK_PRODUCTS[0]?.image || "/img/torta0.png";
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  // Resolve placeholder image from placeholders.ts so updates there propagate automatically
  const fallbackImage = getPlaceholderImage(product);

  // Build up to 2 valid image URLs; fall back to placeholders.ts when none are provided
  const rawImages = [product.image, product.image2].filter(
    (url): url is string => Boolean(url && url.trim())
  );
  const images = rawImages.length > 0 ? rawImages.slice(0, 2) : [fallbackImage];
  const hasMultipleImages = images.length > 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: hasMultipleImages,
    align: "start",
  });

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActiveSlide(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      emblaApi?.scrollPrev();
    },
    [emblaApi]
  );

  const scrollNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      emblaApi?.scrollNext();
    },
    [emblaApi]
  );

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  /** Shared image renderer with automatic fallback to `placeholders.ts` on load error */
  const renderProductImage = (imgUrl: string, altText: string, hoverScaleClass: string) => (
    <img
      src={resolveMediaUrl(imgUrl)}
      alt={altText}
      loading="lazy"
      onError={(e) => {
        // Prevent infinite loop if the fallback asset itself fails
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallbackImage;
      }}
      className={`w-full h-full object-cover transition-transform duration-500 ${hoverScaleClass}`}
    />
  );

  return (
    <Card className="overflow-hidden group flex flex-col justify-between bg-white card-hover-lift">
      {/* Product Image / Sub-Carousel (supports up to 2 images) */}
      <div className="relative aspect-[4/3] overflow-hidden bg-pastel-pink">
        {hasMultipleImages ? (
          <>
            <div className="overflow-hidden h-full" ref={emblaRef}>
              <div className="flex h-full">
                {images.map((imgUrl, idx) => (
                  <div key={idx} className="flex-[0_0_100%] h-full">
                    {renderProductImage(
                      imgUrl,
                      `${product.name} (${idx + 1}/${images.length})`,
                      "group-hover:scale-105"
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-carousel navigation arrows */}
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Imagen anterior del producto"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-white/90 text-gray-700 shadow hover:bg-rose hover:text-white transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Siguiente imagen del producto"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-white/90 text-gray-700 shadow hover:bg-rose hover:text-white transition-colors"
            >
              <ChevronRight size={16} />
            </button>

            {/* Sub-carousel dot indicators */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Ver imagen ${idx + 1}`}
                  onClick={() => emblaApi?.scrollTo(idx)}
                  className={`h-2 rounded-full transition-all ${
                    activeSlide === idx ? "w-5 bg-rose" : "w-2 bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          renderProductImage(images[0], product.name, "group-hover:scale-110")
        )}
      </div>

      {/* Product Details — spacious padding and full description for desktop readability */}
      <CardContent className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {product.name}
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            {product.description}
          </p>

          {/* Ingredients List */}
          <div className="mb-4">
            <p className="text-[11px] uppercase tracking-wider text-gold-dark font-semibold mb-1">
              Ingredientes
            </p>
            <p className="text-xs text-gray-500 leading-relaxed">
              {product.ingredients.join(" • ")}
            </p>
          </div>
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between pt-3 border-t border-blush/30">
          <span className="text-xl font-bold text-gold-dark">
            ${product.price.toFixed(2)}
          </span>
          <Button
            size="sm"
            onClick={handleAdd}
            disabled={outOfStock}
            className="gap-1.5"
          >
            {outOfStock ? (
              "Sin stock"
            ) : added ? (
              <>
                <Check size={15} />
                Agregado
              </>
            ) : (
              <>
                <ShoppingBag size={15} />
                Agregar
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
