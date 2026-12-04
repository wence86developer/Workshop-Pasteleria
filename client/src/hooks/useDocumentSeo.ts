/**
 * useDocumentSeo Hook
 *
 * Updates document <title> and <meta> tags (description, keywords, OpenGraph)
 * from Dashboard SEO settings or individual Article SEO fields.
 */
import { useEffect } from "react";

interface SeoOptions {
  title?: string;
  description?: string;
  keywords?: string;
  ogType?: "website" | "article";
  ogImage?: string;
}

const DEFAULT_TITLE = "Analia Pastelería Artesanal de Autor";
const DEFAULT_DESCRIPTION =
  "Analia Pasteleria — Pastelería artesanal de autor. Tortas, cupcakes, tartas, tortas de boda y mesas dulces elaboradas con ingredientes naturales.";

function upsertMetaTag(
  selectorAttr: "name" | "property",
  key: string,
  content: string
) {
  let tag = document.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${key}"]`
  );
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(selectorAttr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

export function useDocumentSeo({
  title,
  description,
  keywords,
  ogType = "website",
  ogImage,
}: SeoOptions) {
  useEffect(() => {
    const resolvedTitle = title?.trim() || DEFAULT_TITLE;
    const resolvedDescription = description?.trim() || DEFAULT_DESCRIPTION;

    document.title = resolvedTitle;
    upsertMetaTag("name", "description", resolvedDescription);
    upsertMetaTag("property", "og:title", resolvedTitle);
    upsertMetaTag("property", "og:description", resolvedDescription);
    upsertMetaTag("property", "og:type", ogType);

    if (keywords?.trim()) {
      upsertMetaTag("name", "keywords", keywords.trim());
    }
    if (ogImage?.trim()) {
      upsertMetaTag("property", "og:image", ogImage.trim());
    }
  }, [title, description, keywords, ogType, ogImage]);
}
