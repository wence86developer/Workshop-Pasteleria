/**
 * ArticleEditorPage (/admin/articles/new & /admin/articles/:id)
 *
 * Rich-text CMS editor for creating and updating articles.
 * Supports editing title, excerpt, formatted HTML body (`RichTextEditor`),
 * category, comma-separated tags, SEO metadata (meta title, description, keywords, slug),
 * and selecting a featured image or inline article images via `MediaPickerModal`.
 */
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Image as ImageIcon } from "lucide-react";
import {
  createArticle,
  fetchArticleById,
  resolveMediaUrl,
  updateArticle,
} from "../../services/adminApi";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { RichTextEditor } from "../../components/admin/RichTextEditor";
import { MediaPickerModal } from "../../components/admin/MediaPickerModal";

export const ArticleEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    "draft"
  );
  const [category, setCategory] = useState("Novedades");
  const [tagsText, setTagsText] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [saving, setSaving] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<
    "featured" | "editor" | null
  >(null);

  // Load existing article text, SEO metadata, and featured image when editing
  useEffect(() => {
    if (!isNew && id) {
      fetchArticleById(Number(id)).then((a) => {
        setTitle(a.title);
        setSlug(a.slug);
        setExcerpt(a.excerpt);
        setContent(a.content);
        setStatus(a.status);
        setCategory(a.category);
        setTagsText((a.tags || []).join(", "));
        setFeaturedImage(a.featuredImage);
        setSeoTitle(a.seoTitle);
        setSeoDescription(a.seoDescription);
        setSeoKeywords(a.seoKeywords);
      });
    }
  }, [id, isNew]);

  /** Saves the article's formatted content, tags, SEO fields, and featured image. */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title,
      slug,
      excerpt,
      content,
      status,
      category,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      featuredImage,
      seoTitle,
      seoDescription,
      seoKeywords,
    };
    try {
      if (isNew) {
        await createArticle(payload);
      } else {
        await updateArticle(Number(id), payload);
      }
      navigate("/admin/articles");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/articles")}
            className="p-2 rounded-lg bg-white border border-blush/40 hover:bg-pastel-pink"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {isNew ? "Nuevo Artículo" : "Editar Artículo"}
            </h1>
            <p className="text-xs text-gray-500">
              Formato enriquecido, etiquetas y optimización SEO
            </p>
          </div>
        </div>
        <Button type="submit" disabled={saving} className="gap-2">
          <Save size={16} />
          {saving ? "Guardando..." : "Guardar Artículo"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-5 bg-white p-6 rounded-xl border border-blush/40 shadow-sm">
          <div>
            <Label>Título del artículo</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Ej: Secretos de nuestra Torta Red Velvet"
              className="mt-1"
            />
          </div>

          <div>
            <Label>Extracto / Resumen</Label>
            <Textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Breve resumen para listados y redes..."
              className="mt-1"
            />
          </div>

          <div>
            <Label className="mb-1.5 block">Contenido</Label>
            <RichTextEditor
              value={content}
              onChange={setContent}
              onRequestImage={() => setMediaTarget("editor")}
            />
          </div>

          {/* SEO Box */}
          <div className="pt-4 border-t border-blush/30 space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Campos para SEO
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Título SEO (Meta Title)</Label>
                <Input
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Slug URL</Label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="se-genera-automaticamente"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Meta Descripción</Label>
              <Textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Palabras clave (keywords)</Label>
              <Input
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="tortas, bodas, pasteleria artesanal"
                className="mt-1"
              />
            </div>
          </div>
        </div>

        {/* Sidebar Options */}
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-xl border border-blush/40 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Publicación
            </h3>
            <div>
              <Label>Estado</Label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "draft" | "published" | "archived"
                  )
                }
                className="mt-1 w-full h-10 rounded-lg border border-blush bg-white px-3 text-sm"
              >
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
                <option value="archived">Archivado</option>
              </select>
            </div>
            <div>
              <Label>Categoría</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Recetas, Eventos, Novedades..."
                className="mt-1"
              />
            </div>
            <div>
              <Label>Etiquetas (separadas por coma)</Label>
              <Input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="bodas, mesa dulce, tortas"
                className="mt-1"
              />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-blush/40 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold text-gray-900">
              Imagen Destacada
            </h3>
            {featuredImage && (
              <img
                src={resolveMediaUrl(featuredImage)}
                alt="Vista previa"
                className="w-full h-40 object-cover rounded-lg border border-blush/40"
              />
            )}
            <Input
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="URL de imagen"
            />
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={() => setMediaTarget("featured")}
            >
              <ImageIcon size={16} />
              Elegir de Biblioteca
            </Button>
          </div>
        </div>
      </div>

      {/* Inserts the selected image either as the featured cover or inline inside the HTML editor */}
      <MediaPickerModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (mediaTarget === "featured") {
            setFeaturedImage(url);
          } else if (mediaTarget === "editor") {
            const full = resolveMediaUrl(url);
            setContent(
              (prev) => `${prev}<p><img src="${full}" alt="Imagen" /></p>`
            );
          }
        }}
      />
    </form>
  );
};
