import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import {
  bulkActionArticles,
  deleteArticle,
  fetchArticles,
} from "../../services/adminApi";
import { ArticleRecord } from "../../types";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

const STATUS_BADGE: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-gray-100 text-gray-600",
};

const STATUS_LABEL: Record<string, string> = {
  published: "Publicado",
  draft: "Borrador",
  archived: "Archivado",
};

export const ArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState<
    "publish" | "draft" | "archive" | "delete"
  >("publish");

  const load = () => {
    fetchArticles({
      status: statusFilter,
      search: search || undefined,
    }).then(setArticles);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === articles.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(articles.map((a) => a.id));
    }
  };

  const handleBulkApply = async () => {
    if (selectedIds.length === 0) return;
    if (
      bulkAction === "delete" &&
      !window.confirm(`¿Eliminar ${selectedIds.length} artículo(s)?`)
    ) {
      return;
    }
    await bulkActionArticles(selectedIds, bulkAction);
    setSelectedIds([]);
    load();
  };

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`¿Eliminar "${title}"?`)) return;
    await deleteArticle(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Artículos y Novedades
          </h1>
          <p className="text-sm text-gray-500">
            Gestioná artículos con editor enriquecido, categorías, etiquetas y
            SEO.
          </p>
        </div>
        <Link to="/admin/articles/new">
          <Button className="gap-2">
            <Plus size={16} />
            Nuevo Artículo
          </Button>
        </Link>
      </div>

      {/* Filters & Bulk Actions */}
      <div className="bg-white p-4 rounded-xl border border-blush/40 flex flex-col lg:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          {[
            { id: "all", label: "Todos" },
            { id: "published", label: "Publicados" },
            { id: "draft", label: "Borradores" },
            { id: "archived", label: "Archivados" },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setStatusFilter(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                statusFilter === s.id
                  ? "bg-rose text-white"
                  : "bg-pastel-pink/50 text-gray-700 hover:bg-pastel-pink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex items-center gap-2">
            <select
              value={bulkAction}
              onChange={(e) =>
                setBulkAction(
                  e.target.value as "publish" | "draft" | "archive" | "delete"
                )
              }
              className="h-9 rounded-lg border border-blush bg-white px-2.5 text-xs"
            >
              <option value="publish">Publicar seleccionados</option>
              <option value="draft">Pasar a borrador</option>
              <option value="archive">Archivar</option>
              <option value="delete">Eliminar</option>
            </select>
            <Button
              size="sm"
              variant="outline"
              disabled={selectedIds.length === 0}
              onClick={handleBulkApply}
              className="text-xs"
            >
              Aplicar ({selectedIds.length})
            </Button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
            className="flex gap-1.5"
          >
            <div className="relative">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <Input
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 text-xs w-40"
              />
            </div>
          </form>
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-white rounded-xl border border-blush/40 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-pastel-pink/40 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={
                    articles.length > 0 &&
                    selectedIds.length === articles.length
                  }
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="px-4 py-3">Título</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Autor</th>
              <th className="px-4 py-3">Actualizado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {articles.map((a) => (
              <tr key={a.id} className="hover:bg-pastel-pink/10">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(a.id)}
                    onChange={() => toggleSelect(a.id)}
                  />
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-gray-900">{a.title}</p>
                  <p className="text-xs text-gray-400">/{a.slug}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600">
                  {a.category}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      STATUS_BADGE[a.status] || STATUS_BADGE.draft
                    }`}
                  >
                    {STATUS_LABEL[a.status] || a.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600">
                  {a.author?.name || "Admin"}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">
                  {new Date(a.updatedAt).toLocaleDateString("es-AR")}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Link
                    to={`/admin/articles/${a.id}`}
                    className="inline-flex p-1.5 rounded-lg text-gray-600 hover:bg-pastel-pink hover:text-rose"
                    title="Editar"
                  >
                    <Pencil size={16} />
                  </Link>
                  <button
                    onClick={() => handleDelete(a.id, a.title)}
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
        {articles.length === 0 && (
          <p className="p-8 text-center text-xs text-gray-400">
            No hay artículos para mostrar.
          </p>
        )}
      </div>
    </div>
  );
};
