/**
 * OrderForm Component
 *
 * Collects customer details inside the Cart slide-out panel:
 * - First Name, Last Name
 * - Address (required for shipping)
 * - Phone, Email
 * - Delivery Method: In-store pickup ("pickup") or Shipping ("shipping")
 * Submits order to backend and offers Email (mailto:) or WhatsApp (wa.me) confirmation.
 */
import React, { useState } from "react";
import { Mail, MessageCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { BAKERY_INFO } from "../../data/placeholders";
import { createOrder } from "../../services/api";
import { CartItem, OrderInfo } from "../../types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface OrderFormProps {
  items: CartItem[];
  total: number;
  onBack: () => void;
  onSuccess: () => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({
  items,
  total,
  onBack,
  onSuccess,
}) => {
  const [form, setForm] = useState<OrderInfo>({
    firstName: "",
    lastName: "",
    address: "",
    phone: "",
    email: "",
    deliveryMethod: "pickup",
  });

  const [submitting, setSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<{
    orderId?: number;
    whatsappUrl: string;
    mailtoUrl: string;
  } | null>(null);

  /** Build fallback WhatsApp & mailto URLs client-side if backend is offline */
  const buildFallbackUrls = () => {
    const itemLines = items
      .map(
        (i) =>
          `• ${i.product.name} x${i.quantity} — $${(i.product.price * i.quantity).toFixed(2)}`
      )
      .join("\n");

    const deliveryLabel =
      form.deliveryMethod === "pickup" ? "Retiro en local" : "Envío a domicilio";

    const bodyText = `Pedido — Analia Pasteleria\nCliente: ${form.firstName} ${form.lastName}\nTeléfono: ${form.phone}\nEmail: ${form.email}\nEntrega: ${deliveryLabel}\n${
      form.deliveryMethod === "shipping" ? `Dirección: ${form.address}\n` : ""
    }\nProductos:\n${itemLines}\n\nTotal: $${total.toFixed(2)}`;

    const cleanPhone = BAKERY_INFO.whatsappNumber.replace(/\D/g, "");
    return {
      whatsappUrl: `https://wa.me/${cleanPhone}?text=${encodeURIComponent(bodyText)}`,
      mailtoUrl: `mailto:${BAKERY_INFO.email}?subject=${encodeURIComponent(
        `Nuevo Pedido de ${form.firstName} ${form.lastName}`
      )}&body=${encodeURIComponent(bodyText)}&cc=${encodeURIComponent(form.email)}`,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await createOrder({
        ...form,
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          quantity: i.quantity,
          price: i.product.price,
        })),
        total,
      });

      setOrderResult({
        orderId: res.orderId,
        whatsappUrl: res.whatsappUrl,
        mailtoUrl: res.mailtoUrl,
      });
    } catch {
      // Fallback if backend is unreachable
      setOrderResult(buildFallbackUrls());
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    return (
      <div className="space-y-5 text-center py-4">
        <CheckCircle2 className="mx-auto text-green-600" size={44} />
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            ¡Pedido Registrado{orderResult.orderId ? ` #${orderResult.orderId}` : ""}!
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Elegí cómo querés enviar la confirmación de tu pedido:
          </p>
        </div>

        <div className="space-y-3">
          <a
            href={orderResult.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onSuccess}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 transition-colors"
          >
            <MessageCircle size={18} />
            Confirmar por WhatsApp
          </a>

          <a
            href={orderResult.mailtoUrl}
            onClick={onSuccess}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-rose text-white font-medium hover:bg-rose/90 transition-colors"
          >
            <Mail size={18} />
            Enviar Confirmación por Email
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-rose"
      >
        <ArrowLeft size={14} />
        Volver al carrito
      </button>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="order-firstName">Nombre</Label>
          <Input
            id="order-firstName"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="order-lastName">Apellido</Label>
          <Input
            id="order-lastName"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            required
            className="mt-1"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="order-phone">Teléfono</Label>
        <Input
          id="order-phone"
          type="tel"
          placeholder="+54 11 ..."
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="order-email">Correo Electrónico</Label>
        <Input
          id="order-email"
          type="email"
          placeholder="tu@email.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
          className="mt-1"
        />
      </div>

      {/* Delivery Method */}
      <div>
        <Label>Método de Entrega</Label>
        <div className="grid grid-cols-2 gap-2.5 mt-1.5">
          <button
            type="button"
            onClick={() => setForm({ ...form, deliveryMethod: "pickup" })}
            className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
              form.deliveryMethod === "pickup"
                ? "bg-rose text-white border-rose"
                : "bg-white text-gray-700 border-blush"
            }`}
          >
            Retiro en Local
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, deliveryMethod: "shipping" })}
            className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
              form.deliveryMethod === "shipping"
                ? "bg-rose text-white border-rose"
                : "bg-white text-gray-700 border-blush"
            }`}
          >
            Envío a Domicilio
          </button>
        </div>
      </div>

      <div>
        <Label htmlFor="order-address">
          Dirección {form.deliveryMethod === "pickup" ? "(opcional)" : ""}
        </Label>
        <Input
          id="order-address"
          placeholder="Calle, altura, piso/depto"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          required={form.deliveryMethod === "shipping"}
          className="mt-1"
        />
      </div>

      <div className="pt-3 border-t border-blush/40 flex items-center justify-between text-sm font-bold">
        <span>Total a pagar:</span>
        <span className="text-lg text-gold-dark">${total.toFixed(2)}</span>
      </div>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? "Procesando pedido..." : "Continuar"}
      </Button>
    </form>
  );
};
