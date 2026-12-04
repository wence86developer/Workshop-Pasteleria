/**
 * CatalogPage (/admin/catalog)
 *
 * Full CRUD interface for bakery products (cakes, cupcakes, tarts, etc.).
 * Supports editing product text (name, description, comma-separated ingredients),
 * pricing, stock levels, visibility, and selecting/uploading product images
 * via `MediaPickerModal` or direct URL input.
 */
import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, Image as ImageIcon } from "lucide-react";
import {
  createProduct,
  deleteProduct,
  fetchAdminProducts,
  resolveMediaUrl,
  updateProduct,
} from "../../services/adminApi";
import { Product, ProductCategory } from "../../types";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { MediaPickerModal } from "../../components/admin/MediaPickerModal";

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: "cakes", label: "Tortas" },
  { id: "cupcakes", label: "Cupcakes" },
  { id: "tarts", label: "Tartas" },
  { id: "wedding", label: "Tortas de Boda" },
  { id: "cold-sandwiches", label: "Sándwiches Fríos" },
];

export const CatalogPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [stock, setStock] = useState("10");
  const [category, setCategory] = useState<ProductCategory>("cakes");
  const [image, setImage] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  /** Loads all products (including hidden/inactive ones) for admin management. */
  const loadProducts = () => {
    setLoading(true);
    fetchAdminProducts()
      .then(setProducts)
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
    setIngredientsText("");
    setIsActive(true);
    setModalOpen(true);
  };

  /** Populates the modal with an existing product's text, stock, and image URL for editing. */
  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description);
    setPrice(String(p.price));
    setStock(String(p.stock ?? 10));
    setCategory(p.category);
    setImage(p.image);
    setIngredientsText((p.ingredients || []).join(", "));
    setIsActive(p.isActive ?? true);
    setModalOpen(true);
  };

  /** Saves new or edited product text, pricing, stock, and image URL to SQLite. */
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
      // Convert comma-separated ingredient text into an array
      ingredients: ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isActive,
    };

    try {
      if (editing) {
        await updateProduct(editing.id, payload);
      } else {
        await createProduct(payload);
      }
      setModalOpen(false);
      loadProducts();
    } finally {
      setSaving(false);
    }
  };

  /** Deletes a product (or soft-deactivates it on the server if it has historical orders). */
  const handleDelete = async (p: Product) => {
    if (!window.confirm(`¿Eliminar o desactivar "${p.name}"?`)) return;
    await deleteProduct(p.id);
    loadProducts();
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
                        <p className="font-semibold text-gray-900">{p.name}</p>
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

              <div>
                <Label>Imagen de alta calidad (URL o Biblioteca)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="/uploads/... o https://..."
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setMediaOpen(true)}
                  >
                    <ImageIcon size={16} className="mr-1.5" />
                    Biblioteca
                  </Button>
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
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => setImage(url)}
      />
    </div>
  );
};
