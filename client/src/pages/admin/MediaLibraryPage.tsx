/**
 * MediaLibraryPage (/admin/media)
 *
 * Drag-and-drop image gallery backed by `server/uploads/` and SQLite `MediaItem`.
 * Uploaded images can be inspected in a large preview lightbox, copied by URL,
 * or picked directly in Product, Article, and Promotion editors.
 */
import React, { useEffect, useMemo, useState } from "react";
import {
  UploadCloud,
  Trash2,
  Copy,
  Check,
  Search,
  Maximize2,
  X,
} from "lucide-react";
import {
  deleteMediaItem,
  fetchMediaItems,
  resolveMediaUrl,
  uploadMediaFiles,
} from "../../services/adminApi";
import { MediaItem } from "../../types";
import { Input } from "../../components/ui/input";

export const MediaLibraryPage: React.FC = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  /** Fetches all uploaded media items from `/api/media`. */
  const load = () => {
    fetchMediaItems().then(setItems);
  };

  useEffect(() => {
    load();
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.originalName.toLowerCase().includes(q) ||
        (item.alt && item.alt.toLowerCase().includes(q))
    );
  }, [items, search]);

  /** Uploads one or more dropped/selected image files via multipart FormData. */
  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFiles(Array.from(files));
      setItems((prev) => [...uploaded, ...prev]);
    } finally {
      setUploading(false);
    }
  };

  /** Copies the resolved public image URL to the clipboard. */
  const handleCopy = (item: MediaItem) => {
    navigator.clipboard.writeText(resolveMediaUrl(item.url));
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  /** Deletes the media record and its underlying file from `server/uploads/`. */
  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`¿Eliminar "${item.originalName}"?`)) return;
    await deleteMediaItem(item.id);
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    if (previewItem?.id === item.id) {
      setPreviewItem(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Biblioteca Multimedia
          </h1>
          <p className="text-sm text-gray-500">
            Subí imágenes arrastrando y soltando para usarlas en productos,
            promociones o artículos. Hacé clic en cualquier imagen para verla en
            tamaño grande.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <Input
            placeholder="Buscar imagen por nombre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs bg-white"
          />
        </div>
      </div>

      {/* Drag & Drop Zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
          dragging
            ? "border-rose bg-pastel-pink/60"
            : "border-blush bg-white hover:bg-pastel-pink/20"
        }`}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <UploadCloud size={34} className="text-rose mb-2.5" />
        <p className="text-sm font-semibold text-gray-800">
          {uploading
            ? "Subiendo archivos..."
            : "Arrastrá tus imágenes acá o hacé clic para seleccionar"}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          JPG, PNG o WebP hasta 10 MB por archivo
        </p>
      </label>

      {/* Larger, Clearer Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="group bg-white rounded-xl border border-blush/50 overflow-hidden shadow-sm hover:shadow-md hover:border-rose/60 transition-all flex flex-col"
          >
            <button
              type="button"
              onClick={() => setPreviewItem(item)}
              className="relative block h-48 w-full shrink-0 bg-pastel-pink/15 overflow-hidden text-left cursor-zoom-in"
              title="Ampliar imagen"
            >
              <img
                src={resolveMediaUrl(item.url)}
                alt={item.alt || item.originalName}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                <Maximize2 size={14} />
              </span>
            </button>

            <div className="p-3 flex items-center justify-between gap-2 border-t border-blush/20">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">
                  {item.alt || item.originalName}
                </p>
                <p className="text-[11px] text-gray-400 truncate">
                  {formatFileSize(item.size)}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  className="p-1.5 rounded-lg hover:bg-pastel-pink text-gray-600 hover:text-rose transition-colors"
                  title="Copiar URL"
                >
                  {copiedId === item.id ? (
                    <Check size={15} className="text-emerald-600" />
                  ) : (
                    <Copy size={15} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors"
                  title="Eliminar"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <p className="col-span-full text-center text-sm text-gray-400 py-12 bg-white rounded-xl border border-blush/40">
            {items.length === 0
              ? "No hay imágenes en la biblioteca todavía."
              : "No se encontraron imágenes que coincidan con la búsqueda."}
          </p>
        )}
      </div>

      {/* High-Clarity Lightbox Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 sm:p-8"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-blush/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-blush/30 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {previewItem.alt || previewItem.originalName}
                </h3>
                <p className="text-xs text-gray-400 truncate">
                  {previewItem.originalName} · {formatFileSize(previewItem.size)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(previewItem)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-blush/60 text-gray-700 hover:bg-pastel-pink hover:text-rose transition-colors"
                >
                  {copiedId === previewItem.id ? (
                    <>
                      <Check size={14} className="text-emerald-600" />
                      Copiada
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      Copiar URL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(previewItem)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={14} />
                  Eliminar
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Cerrar vista previa"
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-pastel-pink hover:text-gray-800"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-pastel-pink/15 p-4 flex items-center justify-center overflow-auto">
              <img
                src={resolveMediaUrl(previewItem.url)}
                alt={previewItem.alt || previewItem.originalName}
                className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
