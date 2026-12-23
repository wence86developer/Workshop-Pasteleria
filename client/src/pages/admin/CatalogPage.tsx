/**
 * CatalogPage (/admin/catalog)
 *
 * Full CRUD interface for bakery products (cakes, cupcakes, tarts, marquise,
 * desserts, special brownies, etc.).
 * Supports editing product text (name, description, comma-separated ingredients),
 * pricing, stock levels, visibility, and selecting/uploading up to two product images
 * via `MediaPickerModal`, direct file upload, or URL input.
 *
 * Image Storage Note:
 * - Uploaded files are sent to `POST /api/media/upload` and saved on disk in
 *   `server/uploads/` (served statically at `/uploads/<filename>`), with metadata
 *   recorded in the SQLite `MediaItem` table.
 * - Static fallback images are stored in `client/public/img/`.
 */
import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Image as ImageIcon,
  Upload,
  X,
} from "lucide-react";
import {
  createProduct,
  deleteProduct,
  fetchAdminProducts,
  resolveMediaUrl,
  updateProduct,
  uploadMediaFiles,
} from "../../services/adminApi";
import { Product, ProductCategory } from "../../types";
import {
  CatalogProduct,
  dismissPlaceholderId,
  mergeWithFallbackProducts,
} from "../../data/placeholders";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { MediaPickerModal } from "../../components/admin/MediaPickerModal";

/** Category IDs match `SHOP_CATEGORIES` in `src/data/placeholders.ts` so store filters stay in sync. */
const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: "cakes", label: "Tortas" },
  { id: "wedding", label: "Tortas de Boda" },
  { id: "cakes-decorados", label: "Marquises" },
  { id: "cupcakes", label: "Cupcakes" },
  { id: "desserts", label: "Postres" },
  { id: "brownies-decorados", label: "Brownies Especiales" },
  { id: "tarts", label: "Tartas" },
  { id: "cold-sandwiches", label: "Sándwiches Fríos" },
];

export const CatalogPage: React.FC = () => {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<1 | 2 | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<1 | 2 | null>(null);
  const [editing, setEditing] = useState<CatalogProduct | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [stock, setStock] = useState("10");
  const [category, setCategory] = useState<ProductCategory>("cakes");
  const [image, setImage] = useState("");
  const [image2, setImage2] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(null);

  /**
   * Loads all database products and merges fixed `FALLBACK_PRODUCTS` from
   * `placeholders.ts` that are not yet in the database or dismissed.
   */
  const loadProducts = () => {
    setLoading(true);
    fetchAdminProducts()
      .catch(() => [] as Product[])
      .then((dbProducts) => {
        setProducts(mergeWithFallbackProducts(dbProducts));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  /** Resets form state and opens the modal to add a new product. */
  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setPrice("0");
    setStock("10");
    setCategory("cakes");
    setImage("");
    setImage2("");
    setIngredientsText("");
    setIsActive(true);
    setModalOpen(true);
  };

  /** Populates the modal with an existing product's text, stock, and up to 2 image URLs for editing. */
  const openEdit = (p: CatalogProduct) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description);
    setPrice(String(p.price));
    setStock(String(p.stock ?? 10));
    setCategory(p.category);
    setImage(p.image);
    setImage2(p.image2 || "");
    setIngredientsText((p.ingredients || []).join(", "));
    setIsActive(p.isActive ?? true);
    setModalOpen(true);
  };

  /** Uploads a local image file directly to `server/uploads/` and assigns its `/uploads/...` URL to slot 1 or 2. */
  const handleDirectUpload = async (
    slot: 1 | 2,
    files: FileList | null
  ) => {
    if (!files?.length) return;
    setUploadingSlot(slot);
    try {
      const uploaded = await uploadMediaFiles([files[0]]);
      if (uploaded[0]?.url) {
        if (slot === 1) setImage(uploaded[0].url);
        else setImage2(uploaded[0].url);
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  /** Saves new or edited product text, pricing, stock, and up to 2 image URLs to SQLite. */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: Partial<Product> = {
      name,
      description,
      price: parseFloat(price) || 0,
      stock: parseInt(stock, 10) || 0,
      category,
      image: image || "/img/torta0.png",
      image2: image2.trim(),
      // Convert comma-separated ingredient text into an array
      ingredients: ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isActive,
    };

    try {
      if (editing) {
        if (editing.isPlaceholder) {
          // Promote edited placeholder product into SQLite and retire the static placeholder row
          await createProduct(payload);
          if (editing.placeholderId !== undefined) {
            dismissPlaceholderId(editing.placeholderId);
          }
        } else {
          await updateProduct(editing.id, payload);
        }
      } else {
        await createProduct(payload);
      }
      setModalOpen(false);
      loadProducts();
    } finally {
      setSaving(false);
    }
  };

  /** Deletes a product (or permanently removes an already-hidden product). */
  const handleDelete = async (p: CatalogProduct) => {
    const confirmMsg = p.isPlaceholder
      ? `¿Eliminar "${p.name}" del catálogo?`
      : p.isActive === false
      ? `¿Eliminar definitivamente "${p.name}" de la base de datos?`
      : `¿Eliminar o desactivar "${p.name}"?`;

    if (!window.confirm(confirmMsg)) return;
    setFeedback(null);

    if (p.isPlaceholder) {
      if (p.placeholderId !== undefined) {
        dismissPlaceholderId(p.placeholderId);
      }
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
      setFeedback({ type: "info", text: `Producto "${p.name}" eliminado.` });
      return;
    }

    try {
      const res = await deleteProduct(p.id);
      if (res?.message) {
        setFeedback({ type: "info", text: res.message });
      }
      loadProducts();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "No se pudo eliminar el producto.";
      setFeedback({ type: "error", text: msg });
    }
  };

  const filtered = products.filter((p) => {
    const matchesCat = categoryFilter === "all" || p.category === categoryFilter;
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Gestión de Catálogo
          </h1>
          <p className="text-sm text-gray-500">
            Agregá, editá o eliminá tortas, cupcakes y productos con control de
            stock.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus size={16} />
          Nuevo Producto
        </Button>
      </div>

      {/* Filters */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs flex items-center justify-between ${
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 text-gray-500 hover:text-gray-800"
            aria-label="Cerrar aviso"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-blush/40 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <Input
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-lg border border-blush bg-white px-3 text-sm text-gray-800"
        >
          <option value="all">Todas las categorías</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-blush/40 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-pastel-pink/40 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!loading &&
              filtered.map((p) => (
                <tr key={p.id} className="hover:bg-pastel-pink/10">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveMediaUrl(p.image)}
                        alt={p.name}
                        className="w-11 h-11 rounded-lg object-cover border border-blush/40 shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">{p.name}</p>
                          {p.isPlaceholder && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800">
                              Placeholder
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-1 max-w-xs">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {CATEGORIES.find((c) => c.id === p.category)?.label ||
                      p.category}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    ${p.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        (p.stock ?? 0) <= 3
                          ? "bg-orange-100 text-orange-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {p.stock ?? 0} u.
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.isActive !== false
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.isActive !== false ? "Activo" : "Oculto"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-lg text-gray-600 hover:bg-pastel-pink hover:text-rose"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(p)}
                      className="p-1.5 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {loading && (
          <p className="p-8 text-center text-xs text-gray-400">
            Cargando catálogo...
          </p>
        )}
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editing ? "Editar Producto" : "Nuevo Producto"}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label>Nombre</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label>Categoría</Label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ProductCategory)
                    }
                    className="mt-1 w-full h-10 rounded-lg border border-blush bg-white px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Precio ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Stock disponible</Label>
                  <Input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label>Descripción detallada</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Ingredientes (separados por coma)</Label>
                <Input
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="Harina orgánica, Cacao, Manteca..."
                  className="mt-1"
                />
              </div>

              {/* Up to 2 product images — stored in server/uploads/ (via /api/media/upload) or external/static URLs */}
              <div className="space-y-3">
                <div>
                  <Label>Imagen 1 — Principal (URL, Biblioteca o Subir)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="/uploads/... o https://..."
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setMediaTarget(1)}
                    >
                      <ImageIcon size={16} className="mr-1.5" />
                      Biblioteca
                    </Button>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleDirectUpload(1, e.target.files)}
                      />
                      <span className="inline-flex items-center justify-center h-10 px-3 rounded-lg border border-rose text-rose text-xs font-medium hover:bg-blush/20 transition-colors">
                        <Upload size={14} className="mr-1" />
                        {uploadingSlot === 1 ? "Subiendo..." : "Subir"}
                      </span>
                    </label>
                  </div>
                  {image && (
                    <img
                      src={resolveMediaUrl(image)}
                      alt="Vista previa 1"
                      className="mt-2 h-16 w-24 object-cover rounded-lg border border-blush/40"
                    />
                  )}
                </div>

                <div>
                  <Label>Imagen 2 — Opcional para sub-carrusel (máx. 2 imágenes)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={image2}
                      onChange={(e) => setImage2(e.target.value)}
                      placeholder="/uploads/... o https://... (opcional)"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setMediaTarget(2)}
                    >
                      <ImageIcon size={16} className="mr-1.5" />
                      Biblioteca
                    </Button>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleDirectUpload(2, e.target.files)}
                      />
                      <span className="inline-flex items-center justify-center h-10 px-3 rounded-lg border border-rose text-rose text-xs font-medium hover:bg-blush/20 transition-colors">
                        <Upload size={14} className="mr-1" />
                        {uploadingSlot === 2 ? "Subiendo..." : "Subir"}
                      </span>
                    </label>
                    {image2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title="Quitar imagen 2"
                        onClick={() => setImage2("")}
                      >
                        <X size={16} />
                      </Button>
                    )}
                  </div>
                  {image2 && (
                    <img
                      src={resolveMediaUrl(image2)}
                      alt="Vista previa 2"
                      className="mt-2 h-16 w-24 object-cover rounded-lg border border-blush/40"
                    />
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Visible en la tienda online
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Guardando..." : "Guardar Producto"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (mediaTarget === 1) setImage(url);
          if (mediaTarget === 2) setImage2(url);
        }}
      />
    </div>
  );
};
