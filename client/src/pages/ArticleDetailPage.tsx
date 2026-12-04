/**
 * ArticleDetailPage (/novedades/:slug)
 *
 * Renders a single published article with its featured cover, formatted HTML body,
 * tags, author, and full SEO metadata integration from the Dashboard CMS.
 */
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Tag, User, ShoppingBag } from "lucide-react";
import { fetchPublicArticleBySlug } from "../services/api";
import { resolveMediaUrl } from "../services/adminApi";
import { ArticleRecord } from "../types";
import { useDocumentSeo } from "../hooks/useDocumentSeo";
import { Button } from "../components/ui/button";

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<ArticleRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);
    fetchPublicArticleBySlug(slug)
      .then(setArticle)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useDocumentSeo({
    title: article
      ? article.seoTitle || `${article.title} | Analia Pasteleria`
      : undefined,
    description: article
      ? article.seoDescription || article.excerpt
      : undefined,
    keywords: article?.seoKeywords || undefined,
    ogType: article ? "article" : "website",
    ogImage: article?.featuredImage
      ? resolveMediaUrl(article.featuredImage)
      : undefined,
  });

  if (loading) {
    return (
      <main className="pt-28 pb-20 min-h-screen bg-pastel-pink">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="h-80 rounded-2xl bg-white/70 border border-blush/30 animate-pulse" />
        </div>
      </main>
    );
  }

  if (notFound || !article) {
    return (
      <main className="pt-28 pb-20 min-h-screen bg-pastel-pink">
        <div className="max-w-xl mx-auto px-4 text-center bg-white rounded-2xl border border-blush/40 p-10 shadow-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Artículo no encontrado
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            La publicación que buscás no está disponible o fue movida.
          </p>
          <Link to="/novedades">
            <Button className="gap-2">
              <ArrowLeft size={16} />
              Volver a Novedades
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  const publishedDate = new Date(
    article.publishedAt || article.createdAt
  ).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="pt-24 pb-20 min-h-screen bg-pastel-pink">
      <article className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <Link
            to="/novedades"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-rose transition-colors"
          >
            <ArrowLeft size={16} />
            Volver a Novedades
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-blush/40 shadow-sm overflow-hidden">
          {article.featuredImage && (
            <div className="h-64 sm:h-80 w-full overflow-hidden bg-pastel-pink">
              <img
                src={resolveMediaUrl(article.featuredImage)}
                alt={article.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/img/torta0.png";
                }}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-pastel-pink text-gold-dark border border-blush/40">
                {article.category || "Novedades"}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                <Calendar size={13} className="text-rose" />
                {publishedDate}
              </span>
              {article.author?.name && (
                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                  <User size={13} className="text-gold-dark" />
                  {article.author.name}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 leading-tight mb-4">
              {article.title}
            </h1>

            {article.excerpt && (
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-6 pb-6 border-b border-blush/30">
                {article.excerpt}
              </p>
            )}

            {/* Rich HTML body from Dashboard RichTextEditor */}
            <div
              className="article-content text-gray-700 leading-relaxed space-y-4"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {article.tags && article.tags.length > 0 && (
              <div className="mt-8 pt-6 border-t border-blush/30 flex flex-wrap items-center gap-2">
                <Tag size={14} className="text-gold-dark" />
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md text-xs bg-pastel-pink text-gray-700 border border-blush/30"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Storefront CTA */}
        <div className="mt-8 bg-white rounded-2xl border border-blush/40 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              ¿Querés probar nuestras creaciones?
            </h2>
            <p className="text-sm text-gray-600">
              Visitá nuestra tienda online o escribinos para tu próximo evento.
            </p>
          </div>
          <Link to="/shop" className="shrink-0">
            <Button className="gap-2">
              <ShoppingBag size={16} />
              Ir a la Tienda
            </Button>
          </Link>
        </div>
      </article>
    </main>
  );
};
