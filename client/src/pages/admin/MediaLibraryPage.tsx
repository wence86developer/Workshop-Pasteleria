/**
 * MediaLibraryPage (/admin/media)
 *
 * Drag-and-drop image gallery backed by `server/uploads/` and SQLite `MediaItem`.
 * Uploaded images can be copied by URL or picked directly in Product, Article,
 * and Promotion editors.
 */
import React, { useEffect, useState } from "react";
import { UploadCloud, Trash2, Copy, Check } from "lucide-react";
import {
  deleteMediaItem,
  fetchMediaItems,
  resolveMediaUrl,
  uploadMediaFiles,
} from "../../services/adminApi";
import { MediaItem } from "../../types";

export const MediaLibraryPage: React.FC = () => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  /** Fetches all uploaded media items from `/api/media`. */
  const load = () => {
    fetchMediaItems().then(setItems);
  };

  useEffect(() => {
    load();
  }, []);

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
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Biblioteca Multimedia
        </h1>
        <p className="text-sm text-gray-500">
          Subí imágenes arrastrando y soltando para usarlas en productos,
          promociones o artículos.
        </p>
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
        className={`flex flex-col items-center justify-center p-10 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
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
        <UploadCloud size={36} className="text-rose mb-3" />
        <p className="text-sm font-semibold text-gray-800">
          {uploading
            ? "Subiendo archivos..."
            : "Arrastrá tus imágenes acá o hacé clic para seleccionar"}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          JPG, PNG o WebP hasta 10 MB por archivo
        </p>
      </label>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-blush/40 overflow-hidden shadow-sm flex flex-col"
          >
            <div className="aspect-square bg-pastel-pink/20 overflow-hidden">
              <img
                src={resolveMediaUrl(item.url)}
                alt={item.alt || item.originalName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-2.5 flex items-center justify-between gap-1">
              <span className="text-[11px] text-gray-600 truncate">
                {item.originalName}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleCopy(item)}
                  className="p-1 rounded hover:bg-pastel-pink text-gray-600 hover:text-rose"
                  title="Copiar URL"
                >
                  {copiedId === item.id ? (
                    <Check size={14} className="text-emerald-600" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="p-1 rounded hover:bg-red-50 text-gray-600 hover:text-red-600"
                  title="Eliminar"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
