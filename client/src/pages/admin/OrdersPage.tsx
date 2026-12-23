import React, { useEffect, useState } from "react";
import {
  Eye,
  Search,
  Truck,
  PackageCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { fetchOrders, updateOrderStatus } from "../../services/adminApi";
import { OrderRecord, OrderStatus } from "../../types";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

const STATUS_META: Record<
  OrderStatus,
  { label: string; color: string }
> = {
  pending: { label: "Pendiente", color: "bg-amber-100 text-amber-800" },
  in_preparation: {
    label: "En preparación",
    color: "bg-blue-100 text-blue-800",
  },
  ready_for_pickup: {
    label: "Listo para retirar",
    color: "bg-purple-100 text-purple-800",
  },
  shipped: { label: "Enviado", color: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "Entregado", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "Cancelado", color: "bg-red-100 text-red-700" },
};

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchOrders({ status: statusFilter, search: search || undefined })
      .then(setOrders)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (id: number, nextStatus: OrderStatus) => {
    const updated = await updateOrderStatus(id, nextStatus);
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    if (selected?.id === id) setSelected(updated);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Panel de Pedidos</h1>
        <p className="text-sm text-gray-500">
          Revisá pedidos entrantes, datos del cliente y actualizá su estado de
          entrega o retiro.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-blush/40 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "Todos" },
            { id: "pending", label: "Pendientes" },
            { id: "in_preparation", label: "En preparación" },
            { id: "ready_for_pickup", label: "Listos p/ retirar" },
            { id: "shipped", label: "Enviados" },
            { id: "delivered", label: "Entregados" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? "bg-rose text-white"
                  : "bg-pastel-pink/50 text-gray-700 hover:bg-pastel-pink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              placeholder="Cliente, email o tel..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>
          <Button type="submit" size="sm">
            Buscar
          </Button>
        </form>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-blush/40 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-pastel-pink/40 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3"># Pedido</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Entrega</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!loading &&
              orders.map((o) => {
                const meta = STATUS_META[o.status] || STATUS_META.pending;
                return (
                  <tr key={o.id} className="hover:bg-pastel-pink/10">
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      #{o.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">
                        {o.firstName} {o.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{o.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {o.deliveryMethod === "pickup"
                        ? "Retiro en local"
                        : "Envío a domicilio"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      ${o.total.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(o.createdAt).toLocaleDateString("es-AR")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelected(o)}
                        className="gap-1.5 text-xs"
                      >
                        <Eye size={14} />
                        Gestionar
                      </Button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
        {!loading && orders.length === 0 && (
          <p className="p-8 text-center text-xs text-gray-400">
            No se encontraron pedidos con este filtro.
          </p>
        )}
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between border-b border-blush/30 pb-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Pedido #{selected.id}
                </h2>
                <p className="text-xs text-gray-500">
                  Recibido el{" "}
                  {new Date(selected.createdAt).toLocaleString("es-AR")}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-sm text-gray-500 hover:text-gray-800"
              >
                Cerrar ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-pastel-pink/25 p-4 rounded-lg">
              <div>
                <p className="text-xs text-gray-500">Cliente</p>
                <p className="font-semibold text-gray-900">
                  {selected.firstName} {selected.lastName}
                </p>
                <p className="text-xs text-gray-600">{selected.email}</p>
                <p className="text-xs text-gray-600">{selected.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Entrega</p>
                <p className="font-semibold text-gray-900">
                  {selected.deliveryMethod === "pickup"
                    ? "Retiro en local"
                    : "Envío a domicilio"}
                </p>
                {selected.address && (
                  <p className="text-xs text-gray-600">{selected.address}</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase font-semibold text-gray-500 mb-2">
                Productos
              </h3>
              <ul className="divide-y divide-gray-100 border border-blush/30 rounded-lg">
                {selected.items.map((item) => (
                  <li
                    key={item.id}
                    className="px-4 py-2.5 flex items-center justify-between text-sm"
                  >
                    <span>
                      {item.quantity}x{" "}
                      <strong>
                        {item.product?.name || `Producto #${item.productId}`}
                      </strong>
                    </span>
                    <span className="font-medium">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-end mt-3 text-base font-bold text-gray-900">
                Total: ${selected.total.toFixed(2)}
              </div>
            </div>

            <div className="border-t border-blush/30 pt-4">
              <p className="text-xs font-semibold text-gray-700 mb-2.5">
                Actualizar estado del pedido:
              </p>
              {/* Status buttons: the active status remains highlighted with the same color as the hover state (bg-blush/20) */}
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    status: "in_preparation" as OrderStatus,
                    label: "En preparación",
                    icon: <Clock size={14} />,
                  },
                  {
                    status: "ready_for_pickup" as OrderStatus,
                    label: "Listo para retirar",
                    icon: <PackageCheck size={14} />,
                  },
                  {
                    status: "shipped" as OrderStatus,
                    label: "Marcar Enviado",
                    icon: <Truck size={14} />,
                  },
                  {
                    status: "delivered" as OrderStatus,
                    label: "Marcar Entregado",
                    icon: <CheckCircle2 size={14} />,
                  },
                ].map((btn) => {
                  const isActive = selected.status === btn.status;
                  return (
                    <Button
                      key={btn.status}
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(selected.id, btn.status)}
                      className={`gap-1.5 text-xs ${
                        isActive
                          ? "bg-blush/20 border-rose text-rose font-semibold shadow-[0_4px_20px_rgba(244,143,177,0.4)]"
                          : ""
                      }`}
                    >
                      {btn.icon}
                      {btn.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
