import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  ClipboardList,
  ShoppingBag,
  Mail,
  FileText,
  AlertTriangle,
  Activity,
} from "lucide-react";
import { fetchDashboardSummary } from "../../services/adminApi";
import { DashboardSummary } from "../../types";

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardSummary()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-gray-500">
        Cargando métricas del panel...
      </div>
    );
  }

  const m = data?.metrics;

  const cards = [
    {
      label: "Ingresos del Mes",
      value: `$${(m?.monthlyRevenue ?? 0).toFixed(2)}`,
      icon: <DollarSign size={20} className="text-gold-dark" />,
      bg: "bg-amber-50",
      to: "/admin/analytics",
    },
    {
      label: "Pedidos Pendientes",
      value: `${m?.pendingOrders ?? 0} / ${m?.totalOrders ?? 0}`,
      icon: <ClipboardList size={20} className="text-rose" />,
      bg: "bg-pastel-pink",
      to: "/admin/orders",
    },
    {
      label: "Productos en Catálogo",
      value: String(m?.totalProducts ?? 0),
      icon: <ShoppingBag size={20} className="text-rose" />,
      bg: "bg-pastel-pink",
      to: "/admin/catalog",
    },
    {
      label: "Mensajes Sin Leer",
      value: String(m?.unreadMessages ?? 0),
      icon: <Mail size={20} className="text-blue-600" />,
      bg: "bg-blue-50",
      to: "/admin/contacts",
    },
    {
      label: "Artículos Publicados",
      value: `${m?.publishedArticles ?? 0} (${m?.draftArticles ?? 0} borradores)`,
      icon: <FileText size={20} className="text-emerald-600" />,
      bg: "bg-emerald-50",
      to: "/admin/articles",
    },
    {
      label: "Alertas de Stock Bajo",
      value: String(m?.lowStockProducts ?? 0),
      icon: <AlertTriangle size={20} className="text-orange-600" />,
      bg: "bg-orange-50",
      to: "/admin/catalog",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Panel Principal</h1>
        <p className="text-sm text-gray-500">
          Resumen general de ventas, catálogo, contenido y actividad reciente.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="bg-white p-5 rounded-xl border border-blush/40 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
          >
            <div className={`p-3 rounded-xl ${c.bg}`}>{c.icon}</div>
            <div>
              <p className="text-xs font-medium text-gray-500">{c.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5">{c.value}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Activity Log */}
      <div className="bg-white rounded-xl border border-blush/40 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-blush/30 flex items-center gap-2">
          <Activity size={18} className="text-rose" />
          <h2 className="text-base font-semibold text-gray-900">
            Registro de Actividad Reciente
          </h2>
        </div>

        <div className="divide-y divide-gray-100">
          {(data?.recentActivity ?? []).map((log) => (
            <div
              key={log.id}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
            >
              <div>
                <span className="font-semibold text-gray-900">
                  {log.userName}
                </span>{" "}
                <span className="text-gray-600">— {log.details}</span>
              </div>
              <span className="text-xs text-gray-400 shrink-0">
                {new Date(log.createdAt).toLocaleString("es-AR")}
              </span>
            </div>
          ))}
          {(data?.recentActivity ?? []).length === 0 && (
            <p className="px-6 py-8 text-center text-xs text-gray-400">
              No hay actividad registrada todavía.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
