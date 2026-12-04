/**
 * ArticleCard Component
 *
 * Reusable card for displaying a published article/update in both
 * the HomePage NewsSection and the dedicated /novedades page.
 */
import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, User } from "lucide-react";
import { ArticleRecord } from "../../types";
import { resolveMediaUrl } from "../../services/adminApi";

interface ArticleCardProps {
  article: ArticleRecord;
}

function formatArticleDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("es-AR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function getExcerptText(article: ArticleRecord): string {
  if (article.excerpt?.trim()) return article.excerpt.trim();
  const plain = article.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return plain.length > 140 ? `${plain.slice(0, 140)}...` : plain;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  const displayDate = formatArticleDate(article.publishedAt || article.createdAt);
  const excerpt = getExcerptText(article);

  return (
    <article className="bg-white rounded-xl border border-blush/40 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col group">
      <Link
        to={`/novedades/${article.slug}`}
        className="relative h-52 overflow-hidden bg-pastel-pink block"
      >
        <img
          src={
            article.featuredImage
              ? resolveMediaUrl(article.featuredImage)
              : "/img/torta0.png"
          }
          alt={article.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/img/torta0.png";
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-gold-dark shadow-sm border border-blush/30">
          {article.category || "Novedades"}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-2.5">
          {displayDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar size={13} className="text-rose" />
              {displayDate}
            </span>
          )}
          {article.author?.name && (
            <span className="inline-flex items-center gap-1">
              <User size={13} className="text-gold-dark" />
              {article.author.name}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-rose transition-colors leading-snug">
          <Link to={`/novedades/${article.slug}`}>{article.title}</Link>
        </h3>

        {excerpt && (
          <p className="text-sm text-gray-600 leading-relaxed mb-4 line-clamp-3 flex-1">
            {excerpt}
          </p>
        )}

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {article.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md text-[11px] bg-pastel-pink/80 text-gray-700 border border-blush/30"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-blush/30 mt-auto">
          <Link
            to={`/novedades/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose hover:text-gold-dark transition-colors"
          >
            Leer artículo
            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </article>
  );
};
