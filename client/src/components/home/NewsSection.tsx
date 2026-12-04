/**
 * NewsSection Component
 *
 * Displays published articles, proposals, and activities managed from the
 * Admin Dashboard CMS (/admin/articles) on the main landing page.
 */
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Newspaper, ArrowRight } from "lucide-react";
import { fetchPublicArticles } from "../../services/api";
import { ArticleRecord } from "../../types";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { ArticleCard } from "../news/ArticleCard";

export const NewsSection: React.FC = () => {
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  useEffect(() => {
    fetchPublicArticles()
      .then(setArticles)
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(articles.map((a) => a.category).filter(Boolean))
    );
    return unique;
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const list =
      activeCategory === "all"
        ? articles
        : articles.filter((a) => a.category === activeCategory);
    return list.slice(0, 6);
  }, [articles, activeCategory]);

  return (
    <section
      id="news"
      className="py-20 bg-pastel-pink/40 border-t border-blush/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Novedades & Propuestas
          </p>
          <h2
            ref={titleRef}
            className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3"
          >
            Noticias, Actividades y Propuestas
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
            Enterate de nuestras últimas creaciones, talleres, eventos especiales
            y propuestas pensadas para tus celebraciones.
          </p>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all",
                activeCategory === "all"
                  ? "bg-rose text-white shadow-sm"
                  : "bg-white text-gray-700 border border-blush/50 hover:bg-pastel-pink"
              )}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all",
                  activeCategory === cat
                    ? "bg-rose text-white shadow-sm"
                    : "bg-white text-gray-700 border border-blush/50 hover:bg-pastel-pink"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 rounded-xl bg-white/70 border border-blush/30 animate-pulse"
              />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-blush/40 p-10 text-center max-w-xl mx-auto shadow-sm">
            <Newspaper size={32} className="text-rose mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              Pronto nuevas publicaciones
            </h3>
            <p className="text-sm text-gray-600">
              Estamos preparando nuevas propuestas, recetas y actividades para
              compartir con vos.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link to="/novedades">
                <Button variant="outline" className="gap-2 bg-white">
                  Ver todas las novedades
                  <ArrowRight size={16} />
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
