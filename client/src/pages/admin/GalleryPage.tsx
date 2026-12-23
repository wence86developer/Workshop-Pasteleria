/**
 * GalleryPage (/admin/gallery)
 *
 * Admin-only gallery manager for uploading photos and videos to the public
 * site gallery, editing item descriptions/categories, and deleting items.
 */
import React, { useEffect, useState } from "react";
import {
  UploadCloud,
  Trash2,
  Pencil,
  Heart,
  Film,
  Image as ImageIcon,
} from "lucide-react";
import { GALLERY_CATEGORIES } from "../../data/placeholders";
import {
  deleteGalleryItem,
  fetchAdminGallery,
  resolveMediaUrl,
  updateGalleryItem,
  uploadGalleryFiles,
} from "../../services/adminApi";
import { GalleryCategory, GalleryImage } from "../../types";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

export const GalleryPage: React.FC = () => {
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Upload form state
  const [uploadCategory, setUploadCategory] =
    useState<GalleryCategory>("cakes");
  const [uploadAlt, setUploadAlt] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [dragging, setDragging] = useState(false);

  // Edit modal state
  const [editingItem, setEditingItem] = useState<GalleryImage | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [editCategory, setEditCategory] = useState<GalleryCategory>("cakes");
  const [savingEdit, setSavingEdit] = useState(false);

  const load = () => {
    setLoading(true);
    fetchAdminGallery(filterCategory)
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCategory]);

  const handleFilePick = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setSelectedFiles(Array.from(fileList));
    setUploadErr("");
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setUploadErr("Seleccioná al menos una foto o video para subir.");
      return;
    }

    setUploading(true);
    setUploadErr("");
    try {
      const created = await uploadGalleryFiles(
        selectedFiles,
        uploadCategory,
        uploadAlt.trim()
      );
      if (filterCategory === "all" || filterCategory === uploadCategory) {
        setItems((prev) => [...created, ...prev]);
      } else {
        setFilterCategory(uploadCategory);
      }
      setSelectedFiles([]);
      setUploadAlt("");
    } catch (err: unknown) {
      setUploadErr(
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "No se pudo subir el archivo."
      );
    } finally {
      setUploading(false);
    }
  };

  const openEdit = (item: GalleryImage) => {
    setEditingItem(item);
    setEditAlt(item.alt);
    setEditCategory(item.category);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const updated = await updateGalleryItem(editingItem.id, {
        alt: editAlt.trim(),
        category: editCategory,
      });
      setItems((prev) =>
        prev.map((x) => (x.id === updated.id ? updated : x))
      );
      setEditingItem(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (item: GalleryImage) => {
    if (
      !window.confirm(
        `¿Eliminar "${item.alt || "este elemento"}" de la galería pública?`
      )
    ) {
      return;
    }
    await deleteGalleryItem(item.id);
    setItems((prev) => prev.filter((x) => x.id !== item.id));
  };

  const getCategoryLabel = (catId: string) =>
    GALLERY_CATEGORIES.find((c) => c.id === catId)?.label || catId;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Galería del Sitio (Fotos y Videos)
        </h1>
        <p className="text-sm text-gray-500">
          Subí, editá o eliminá fotos y videos que se muestran en la galería
          pública. Acceso exclusivo para administradores.
        </p>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUploadSubmit}
        className="bg-white p-6 rounded-xl border border-blush/40 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="gallery-category">Categoría</Label>
            <select
              id="gallery-category"
              value={uploadCategory}
              onChange={(e) =>
                setUploadCategory(e.target.value as GalleryCategory)
              }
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
            <Label htmlFor="gallery-alt">Descripción / Título</Label>
            <Input
              id="gallery-alt"
              placeholder="Ej: Torta Red Velvet con frutos rojos"
              value={uploadAlt}
              onChange={(e) => setUploadAlt(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFilePick(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
            dragging
              ? "border-rose bg-pastel-pink/60"
              : "border-blush bg-pastel-pink/15 hover:bg-pastel-pink/30"
          }`}
        >
          <input
            type="file"
            accept="image/*,video/mp4,video/webm,video/quicktime"
            multiple
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files)}
          />
          <UploadCloud size={32} className="text-rose mb-2" />
          <p className="text-sm font-semibold text-gray-800">
            {selectedFiles.length > 0
              ? `${selectedFiles.length} archivo(s) seleccionado(s): ${selectedFiles
                  .map((f) => f.name)
                  .join(", ")}`
              : "Arrastrá fotos o videos acá, o hacé clic para seleccionar"}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Fotos (JPG, PNG, WebP) o Videos (MP4, WebM, MOV) hasta 50 MB
          </p>
        </label>

        {uploadErr && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {uploadErr}
          </div>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={uploading || selectedFiles.length === 0}
            className="gap-2"
          >
            <UploadCloud size={16} />
            {uploading ? "Subiendo a galería..." : "Publicar en Galería"}
          </Button>
        </div>
      </form>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterCategory("all")}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            filterCategory === "all"
              ? "bg-rose text-white"
              : "bg-white text-gray-700 border border-blush/50 hover:bg-pastel-pink"
          }`}
        >
          Todas
        </button>
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filterCategory === cat.id
                ? "bg-rose text-white"
                : "bg-white text-gray-700 border border-blush/50 hover:bg-pastel-pink"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {loading ? (
        <p className="text-sm text-gray-500 py-8 text-center">
          Cargando galería...
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-gray-500 py-8 text-center bg-white rounded-xl border border-blush/40">
          No hay elementos en esta categoría.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-blush/40 overflow-hidden shadow-sm flex flex-col"
            >
              <div className="aspect-[4/3] bg-pastel-pink/20 relative overflow-hidden">
                {item.mediaType === "video" ? (
                  <video
                    src={resolveMediaUrl(item.src)}
                    controls
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={resolveMediaUrl(item.src)}
                    alt={item.alt}
                    className="w-full h-full object-cover"
                  />
                )}
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/90 text-[11px] font-medium text-gray-700 shadow-sm">
                  {item.mediaType === "video" ? (
                    <>
                      <Film size={12} className="text-rose" /> Video
                    </>
                  ) : (
                    <>
                      <ImageIcon size={12} className="text-rose" /> Foto
                    </>
                  )}
                </span>
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-gold-dark">
                    {getCategoryLabel(item.category)}
                  </p>
                  <p className="text-sm text-gray-800 line-clamp-2 mt-0.5">
                    {item.alt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-blush/20">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Heart size={13} className="text-rose" />
                    {item.likes}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-1.5 rounded-lg hover:bg-pastel-pink text-gray-600 hover:text-rose"
                      title="Editar"
                      aria-label={`Editar ${item.alt}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-600"
                      title="Eliminar"
                      aria-label={`Eliminar ${item.alt}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Dialog
        open={!!editingItem}
        onClose={() => setEditingItem(null)}
        title="Editar Elemento de Galería"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <Label htmlFor="edit-gallery-category">Categoría</Label>
            <select
              id="edit-gallery-category"
              value={editCategory}
              onChange={(e) =>
                setEditCategory(e.target.value as GalleryCategory)
              }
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
            <Label htmlFor="edit-gallery-alt">Descripción</Label>
            <Input
              id="edit-gallery-alt"
              value={editAlt}
              onChange={(e) => setEditAlt(e.target.value)}
              required
              className="mt-1.5"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditingItem(null)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={savingEdit}>
              {savingEdit ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
