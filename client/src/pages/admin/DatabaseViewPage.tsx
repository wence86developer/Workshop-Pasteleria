import React, { useEffect, useState } from "react";
import { Database, RefreshCw } from "lucide-react";
import { fetchDbTableRows, fetchDbTables } from "../../services/adminApi";
import { Button } from "../../components/ui/button";

export const DatabaseViewPage: React.FC = () => {
  const [engine, setEngine] = useState("SQLite");
  const [tables, setTables] = useState<
    { name: string; label: string; rowCount: number }[]
  >([]);
  const [activeTable, setActiveTable] = useState<string>("Product");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const loadTables = () => {
    fetchDbTables().then((res) => {
      setEngine(res.engine);
      setTables(res.tables);
    });
  };

  const loadRows = (tbl: string, p: number) => {
    setLoading(true);
    fetchDbTableRows(tbl, p, 15)
      .then((res) => {
        setRows(res.rows);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTables();
  }, []);

  useEffect(() => {
    loadRows(activeTable, page);
  }, [activeTable, page]);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Database size={22} className="text-rose" />
            Vista de Base de Datos ({engine})
          </h1>
          <p className="text-sm text-gray-500">
            Inspector de solo lectura de las tablas almacenadas en SQLite.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            loadTables();
            loadRows(activeTable, page);
          }}
          className="gap-1.5"
        >
          <RefreshCw size={14} />
          Actualizar
        </Button>
      </div>

      {/* Table Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {tables.map((t) => (
          <button
            key={t.name}
            onClick={() => {
              setActiveTable(t.name);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTable === t.name
                ? "bg-rose text-white"
                : "bg-white border border-blush/40 text-gray-700 hover:bg-pastel-pink"
            }`}
          >
            {t.label} ({t.rowCount})
          </button>
        ))}
      </div>

      {/* Rows Table */}
      <div className="bg-white rounded-xl border border-blush/40 shadow-sm overflow-x-auto">
        {loading ? (
          <p className="p-8 text-center text-xs text-gray-400">
            Consultando registros...
          </p>
        ) : rows.length === 0 ? (
          <p className="p-8 text-center text-xs text-gray-400">
            Tabla vacía.
          </p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-pastel-pink/40 uppercase text-gray-600">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-3 py-2.5 whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-pastel-pink/10">
                  {columns.map((col) => {
                    const val = row[col];
                    const str =
                      val === null || val === undefined
                        ? "—"
                        : typeof val === "object"
                        ? JSON.stringify(val)
                        : String(val);
                    return (
                      <td
                        key={col}
                        className="px-3 py-2 max-w-[220px] truncate text-gray-700"
                        title={str}
                      >
                        {str}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            Página {page} · {total} registros totales
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page * 15 >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
