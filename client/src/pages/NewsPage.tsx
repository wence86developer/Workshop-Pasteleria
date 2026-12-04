/**
 * NewsPage (/novedades)
 *
 * Full public listing of published articles, proposals, and activities
 * with search, category filtering, and Dashboard SEO defaults.
 */
import React, { useEffect, useMemo, useState } from "react";
import { Newspaper, Search } from "lucide-react";
import { fetchPublicArticles, fetchPublicSettings } from "../services/api";
import { ArticleRecord } from "../types";
import { useDocumentSeo } from "../hooks/useDocumentSeo";
import { cn } from "../lib/utils";
import { Input } from "../components/ui/input";
import { ArticleCard } from "../components/news/ArticleCard";

export const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [seoSettings, setSeoSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    window.scrollTo({ top: 0 });
    fetchPublicArticles()
      .then(setArticles)
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));

    fetchPublicSettings()
      .then(setSeoSettings)
      .catch(() => {});
  }, []);

  useDocumentSeo({
    title: seoSettings.seo_default_title
      ? `Novedades y Propuestas | ${seoSettings.seo_default_title}`
      : "Novedades, Propuestas y Actividades | Analia Pasteleria",
    description:
      seoSettings.seo_default_description ||
      "Enterate de nuestras últimas noticias, propuestas de temporada, talleres y actividades en Analia Pasteleria.",
  });

  const categories = useMemo(
    () => Array.from(new Set(articles.map((a) => a.category).filter(Boolean))),
    [articles]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat =
        selectedCategory === "all" || a.category === selectedCategory;
      const matchesQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

  return (
    <main className="pt-24 pb-20 min-h-screen bg-pastel-pink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark font-semibold mb-2">
            Blog & Actualidad
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Novedades, Propuestas y Actividades
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
            Explorá todas nuestras publicaciones sobre pastelería artesanal,
            próximos eventos, talleres y lanzamientos de temporada.
          </p>
        </div>

        {/* Search & Category Filters */}
        <div className="bg-white rounded-2xl border border-blush/40 shadow-sm p-4 sm:p-5 mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                selectedCategory === "all"
                  ? "bg-rose text-white"
                  : "bg-pastel-pink/70 text-gray-700 hover:bg-pastel-pink"
              )}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors",
                  selectedCategory === cat
                    ? "bg-rose text-white"
                    : "bg-pastel-pink/70 text-gray-700 hover:bg-pastel-pink"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar novedades..."
              className="pl-9"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 rounded-xl bg-white/70 border border-blush/30 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-blush/40 p-12 text-center max-w-lg mx-auto shadow-sm">
            <Newspaper size={34} className="text-rose mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              No encontramos publicaciones
            </h2>
            <p className="text-sm text-gray-600">
              Probá limpiando los filtros o volvé pronto para ver nuevas
              novedades.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
