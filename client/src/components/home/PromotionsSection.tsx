import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { fetchActivePromotions } from "../../services/api";
import { resolveMediaUrl } from "../../services/adminApi";
import { PromotionBanner } from "../../types";
import { Button } from "../ui/button";

export const PromotionsSection: React.FC = () => {
  const [banners, setBanners] = useState<PromotionBanner[]>([]);

  useEffect(() => {
    fetchActivePromotions()
      .then(setBanners)
      .catch(() => {});
  }, []);

  if (banners.length === 0) return null;

  return (
    <section className="py-14 bg-white border-b border-blush/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-2 mb-8">
          <Sparkles size={18} className="text-gold" />
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center">
            Promociones Especiales
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((b) => (
            <div
              key={b.id}
              className="relative rounded-2xl overflow-hidden shadow-md border border-blush/40 group min-h-[260px] flex items-end"
            >
              <img
                src={resolveMediaUrl(b.imageUrl)}
                alt={b.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/img/torta0.png";
                }}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
              <div className="relative z-10 p-6 text-white w-full">
                <h3 className="text-xl font-bold mb-1">{b.title}</h3>
                {b.subtitle && (
                  <p className="text-xs sm:text-sm text-white/90 mb-4 max-w-md">
                    {b.subtitle}
                  </p>
                )}
                {b.linkUrl.startsWith("/#") ? (
                  <a href={b.linkUrl}>
                    <Button size="sm">{b.buttonText || "Ver más"}</Button>
                  </a>
                ) : (
                  <Link to={b.linkUrl || "/shop"}>
                    <Button size="sm">{b.buttonText || "Ver más"}</Button>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
