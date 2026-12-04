import React, { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { fetchSalesAnalytics } from "../../services/adminApi";
import { SalesAnalyticsResponse } from "../../types";
import {
  SalesProgressList,
  SimplePieChart,
} from "../../components/admin/SalesCharts";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

export const AnalyticsPage: React.FC = () => {
  const now = new Date();
  const [granularity, setGranularity] = useState<
    "date" | "day" | "month" | "year"
  >("month");
  const [date, setDate] = useState(now.toISOString().slice(0, 10));
  const [month, setMonth] = useState(now.toISOString().slice(0, 7));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [data, setData] = useState<SalesAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchSalesAnalytics({ granularity, date, month, year })
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [granularity]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Panel de Gráficos y Ventas
        </h1>
        <p className="text-sm text-gray-500">
          Analizá ingresos, categorías y progreso de ventas por fecha exacta,
          día, mes o año.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-blush/40 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Agrupar / Buscar por
          </label>
          <select
            value={granularity}
            onChange={(e) =>
              setGranularity(
                e.target.value as "date" | "day" | "month" | "year"
              )
            }
            className="h-10 rounded-lg border border-blush bg-white px-3 text-sm"
          >
            <option value="date">Fecha específica</option>
            <option value="day">Día</option>
            <option value="month">Mes</option>
            <option value="year">Año</option>
          </select>
        </div>

        {(granularity === "date" || granularity === "day") && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Fecha
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        )}

        {granularity === "month" && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Mes y Año
            </label>
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </div>
        )}

        {granularity === "year" && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Año
            </label>
            <Input
              type="number"
              min="2020"
              max="2035"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-28"
            />
          </div>
        )}

        <Button onClick={load} className="gap-2">
          <Calendar size={16} />
          Aplicar Filtro
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-blush/40 shadow-sm">
          <p className="text-xs text-gray-500">Ingresos del Período</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ${(data?.summary.totalRevenue ?? 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-blush/40 shadow-sm">
          <p className="text-xs text-gray-500">Pedidos Totales</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {data?.summary.totalOrders ?? 0}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-blush/40 shadow-sm">
          <p className="text-xs text-gray-500">Ticket Promedio</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ${(data?.summary.averageTicket ?? 0).toFixed(2)}
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-xs text-gray-400 py-10">
          Calculando gráficos...
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SimplePieChart
              title="Ventas por Categoría ($)"
              data={(data?.byCategory ?? []).map((c) => ({
                label: c.category,
                value: c.revenue,
              }))}
              formatValue={(v) => `$${v.toFixed(2)}`}
            />
            <SimplePieChart
              title="Pedidos por Estado"
              data={(data?.byStatus ?? []).map((s) => ({
                label: s.status,
                value: s.count,
              }))}
              formatValue={(v) => `${v} ped.`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SalesProgressList
              title="Progreso de Ventas en el Período"
              items={(data?.timeline ?? []).map((t) => ({
                label: t.label,
                value: t.revenue,
              }))}
            />
            <SalesProgressList
              title="Productos Más Vendidos"
              items={(data?.topProducts ?? []).map((p) => ({
                label: p.name,
                value: p.revenue,
                subtitle: `${p.quantity} u.`,
              }))}
            />
          </div>
        </>
      )}
    </div>
  );
};
