import React, { useEffect, useState } from "react";
import { CheckCircle, MailOpen, Trash2 } from "lucide-react";
import {
  deleteContactMessage,
  fetchContactMessages,
  updateContactMessage,
} from "../../services/adminApi";
import { ContactMessage } from "../../types";
import { Button } from "../../components/ui/button";
import { Textarea } from "../../components/ui/textarea";

const STATUS_STYLE: Record<string, string> = {
  unread: "bg-rose/15 text-rose",
  read: "bg-blue-100 text-blue-700",
  responded: "bg-emerald-100 text-emerald-700",
};

const STATUS_LABEL: Record<string, string> = {
  unread: "Sin leer",
  read: "Leído",
  responded: "Respondido",
};

export const ContactsPage: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [notes, setNotes] = useState("");

  const load = () => {
    fetchContactMessages(filter).then(setMessages);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const openMessage = (m: ContactMessage) => {
    setSelected(m);
    setNotes(m.adminNotes || "");
    if (m.status === "unread") {
      updateContactMessage(m.id, { status: "read" }).then((updated) => {
        setMessages((prev) => prev.map((x) => (x.id === m.id ? updated : x)));
        setSelected(updated);
      });
    }
  };

  const handleUpdate = async (status: "read" | "responded") => {
    if (!selected) return;
    const updated = await updateContactMessage(selected.id, {
      status,
      adminNotes: notes,
    });
    setMessages((prev) =>
      prev.map((x) => (x.id === selected.id ? updated : x))
    );
    setSelected(updated);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Eliminar este mensaje?")) return;
    await deleteContactMessage(id);
    setMessages((prev) => prev.filter((x) => x.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Mensajes y Reservas
        </h1>
        <p className="text-sm text-gray-500">
          Consultas recibidas desde el formulario de contacto y eventos
          especiales.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "Todos" },
          { id: "unread", label: "Sin leer" },
          { id: "read", label: "Leídos" },
          { id: "responded", label: "Respondidos" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filter === f.id
                ? "bg-rose text-white"
                : "bg-white border border-blush/40 text-gray-700 hover:bg-pastel-pink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-blush/40 shadow-sm divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
          {messages.map((m) => (
            <button
              key={m.id}
              onClick={() => openMessage(m)}
              className={`w-full text-left p-4 hover:bg-pastel-pink/20 transition-colors ${
                selected?.id === m.id ? "bg-pastel-pink/40" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-sm text-gray-900 truncate">
                  {m.name}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                    STATUS_STYLE[m.status]
                  }`}
                >
                  {STATUS_LABEL[m.status]}
                </span>
              </div>
              <p className="text-xs text-gold-dark font-medium">
                {m.eventType}
              </p>
              <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                {m.message}
              </p>
            </button>
          ))}
          {messages.length === 0 && (
            <p className="p-8 text-center text-xs text-gray-400">
              No hay mensajes en esta bandeja.
            </p>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-blush/40 shadow-sm p-6">
          {selected ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between border-b border-blush/30 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {selected.email} {selected.phone && `· ${selected.phone}`}
                  </p>
                  <p className="text-xs text-gold-dark font-semibold mt-1">
                    {selected.eventType} ·{" "}
                    {new Date(selected.createdAt).toLocaleString("es-AR")}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(selected.id)}
                  className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                  title="Eliminar mensaje"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="p-4 rounded-lg bg-pastel-pink/25 text-sm text-gray-800 whitespace-pre-wrap">
                {selected.message}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Notas internas de seguimiento
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej: Presupuesto enviado por WhatsApp..."
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpdate("read")}
                  className="gap-1.5"
                >
                  <MailOpen size={15} />
                  Guardar como Leído
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleUpdate("responded")}
                  className="gap-1.5"
                >
                  <CheckCircle size={15} />
                  Marcar Respondido
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-center text-xs text-gray-400 py-20">
              Seleccioná un mensaje de la lista para ver los detalles.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
