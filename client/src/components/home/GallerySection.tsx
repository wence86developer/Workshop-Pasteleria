/**
 * GallerySection Component
 *
 * Showcases bakery creations organized by categories (Tortas, Cupcakes, Tartas,
 * Mesas Dulces, Sándwiches Fríos). Selecting a category updates the carousel.
 * Includes a modal allowing visitors to upload their own photos of creations.
 */
import React, { useState } from "react";
import { Upload } from "lucide-react";
import { GALLERY_CATEGORIES } from "../../data/placeholders";
import { useLikes } from "../../context/LikesContext";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { GalleryCategory } from "../../types";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { GalleryCarousel } from "./GalleryCarousel";

export const GallerySection: React.FC = () => {
  const { images, likedIds, toggleLike, addUserImage } = useLikes();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("cakes");
  const [uploadOpen, setUploadOpen] = useState(false);

  // Upload form state
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadCategory, setUploadCategory] = useState<GalleryCategory>("cakes");
  const [uploadPreview, setUploadPreview] = useState<string>("");

  const titleRef = useScrollReveal<HTMLHeadingElement>({
    origin: "left",
    distance: "70px",
  });

  const filteredImages = images.filter((img) => img.category === activeCategory);

  /** Read selected image file as base64 Data URL for immediate gallery preview */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setUploadPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  /** Submit uploaded photo to gallery state */
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadPreview) return;

    addUserImage({
      src: uploadPreview,
      alt: uploadAlt.trim() || "Creación compartida por cliente",
      category: uploadCategory,
    });

    setActiveCategory(uploadCategory);
    setUploadPreview("");
    setUploadAlt("");
    setUploadOpen(false);
  };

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
            Explorá cada categoría, dale &ldquo;me gusta&rdquo; a tus postres favoritos,
            compartilos en redes o subí una foto de tu propia celebración y participa de sorteos y promociones especiales.
          </p>
        </div>

        {/* Category Filter Tabs + Upload Button */}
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

          <Button
            variant="outline"
            size="sm"
            onClick={() => setUploadOpen(true)}
            className="ml-2 gap-1.5 border-gold text-gold-dark hover:bg-gold/10"
          >
            <Upload size={15} />
            Subir Foto
          </Button>
        </div>

        {/* Category Carousel */}
        <GalleryCarousel
          images={filteredImages}
          likedIds={likedIds}
          onToggleLike={toggleLike}
        />
      </div>

      {/* Upload Creation Modal */}
      <Dialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Compartí tu Creación"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div>
            <Label htmlFor="upload-category">Categoría</Label>
            <select
              id="upload-category"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as GalleryCategory)}
              className="mt-1.5 w-full h-10 rounded-lg border border-blush bg-white px-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="upload-alt">Descripción breve</Label>
            <Input
              id="upload-alt"
              placeholder="Ej: Torta de cumpleaños con flores..."
              value={uploadAlt}
              onChange={(e) => setUploadAlt(e.target.value)}
              className="mt-1.5"
              required
            />
          </div>

          <div>
            <Label htmlFor="upload-file">Seleccionar imagen</Label>
            <Input
              id="upload-file"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-1.5 cursor-pointer"
              required
            />
          </div>

          {uploadPreview && (
            <div className="rounded-lg overflow-hidden border border-blush/50 max-h-48">
              <img
                src={uploadPreview}
                alt="Vista previa"
                className="w-full h-48 object-cover"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setUploadOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={!uploadPreview}>
              Publicar en Galería
            </Button>
          </div>
        </form>
      </Dialog>
    </section>
  );
};
