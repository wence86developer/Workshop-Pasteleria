/**
 * MediaPickerModal
 *
 * Reusable modal for picking an existing image from the Media Library
 * or uploading new images directly into `server/uploads/` while editing
 * products, articles, or promotional banners.
 */
import React, { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import {
  fetchMediaItems,
  resolveMediaUrl,
  uploadMediaFiles,
} from "../../services/adminApi";
import { MediaItem } from "../../types";
import { Button } from "../ui/button";

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelect,
}) => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchMediaItems()
        .then(setItems)
        .catch(() => {});
    }
  }, [open]);

  if (!open) return null;

  /** Uploads selected image files directly from the modal and prepends them to the grid. */
  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFiles(Array.from(files));
      setItems((prev) => [...uploaded, ...prev]);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-blush/30 flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-900">
            Seleccionar de Biblioteca Multimedia
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-500 hover:text-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-blush/20 flex items-center justify-between bg-pastel-pink/20">
          <span className="text-xs text-gray-600">
            Elegí una imagen existente o subí una nueva
          </span>
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
            <Button type="button" size="sm" disabled={uploading}>
              <Upload size={14} className="mr-1.5" />
              {uploading ? "Subiendo..." : "Subir Imagen"}
            </Button>
          </label>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.url);
                onClose();
              }}
              className="group relative aspect-square rounded-lg overflow-hidden border border-blush/40 hover:border-rose transition-all"
            >
              <img
                src={resolveMediaUrl(item.url)}
                alt={item.alt || item.originalName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
            </button>
          ))}
          {items.length === 0 && (
            <p className="col-span-full text-center text-xs text-gray-400 py-10">
              No hay imágenes en la biblioteca todavía. ¡Subí la primera!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
