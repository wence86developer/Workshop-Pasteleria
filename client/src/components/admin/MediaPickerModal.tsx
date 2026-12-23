/**
 * MediaPickerModal
 *
 * Reusable expanded modal for picking an existing image from the Media Library
 * or uploading new images directly into `server/uploads/` while editing
 * products, articles, or promotional banners.
 */
import React, { useEffect, useMemo, useState } from "react";
import { Search, Upload, X } from "lucide-react";
import {
  fetchMediaItems,
  resolveMediaUrl,
  uploadMediaFiles,
} from "../../services/adminApi";
import { MediaItem } from "../../types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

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
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) {
      setSearch("");
      fetchMediaItems()
        .then(setItems)
        .catch(() => {});
    }
  }, [open]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.originalName.toLowerCase().includes(q) ||
        (item.alt && item.alt.toLowerCase().includes(q))
    );
  }, [items, search]);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6">
      <div className="bg-white rounded-xl max-w-6xl w-[95vw] h-[90vh] max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-blush/40">
        <div className="px-6 py-4 border-b border-blush/30 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Seleccionar de Biblioteca Multimedia
            </h3>
            <p className="text-xs text-gray-500">
              Hacé clic en una imagen para seleccionarla ({filteredItems.length}{" "}
              disponible{filteredItems.length === 1 ? "" : "s"})
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar biblioteca"
            className="p-1.5 rounded-lg text-gray-500 hover:bg-pastel-pink hover:text-gray-800 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-blush/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-pastel-pink/20 shrink-0">
          <div className="relative flex-1 max-w-sm">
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

          <label className="cursor-pointer shrink-0">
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

        <div className="p-6 overflow-y-auto flex-1 min-h-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.url);
                  onClose();
                }}
                className="group block w-full rounded-xl overflow-hidden border border-blush/50 bg-white hover:border-rose hover:shadow-md transition-all text-left"
              >
                <div className="relative h-48 w-full bg-pastel-pink/15 overflow-hidden">
                  <img
                    src={resolveMediaUrl(item.url)}
                    alt={item.alt || item.originalName}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 rounded-full bg-white/95 text-rose text-xs font-semibold shadow">
                      Seleccionar
                    </span>
                  </span>
                </div>
                <div className="px-3 py-2.5 border-t border-blush/20 w-full bg-white">
                  <p className="text-xs font-medium text-gray-700 truncate">
                    {item.alt || item.originalName}
                  </p>
                </div>
              </button>
            ))}
            {filteredItems.length === 0 && (
              <p className="col-span-full text-center text-sm text-gray-400 py-14">
                {items.length === 0
                  ? "No hay imágenes en la biblioteca todavía. ¡Subí la primera!"
                  : "No se encontraron imágenes que coincidan con la búsqueda."}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
