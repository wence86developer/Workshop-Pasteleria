/**
 * OrderForm Component
 *
 * Collects customer details inside the Cart slide-out panel:
 * - First Name, Last Name, Phone, Email
 * - Delivery Method: In-store pickup ("pickup") or Home delivery ("shipping")
 *   Home delivery is disabled whenever delivery service is inactive or outside active hours.
 * - Submits order to backend which dispatches customer Email + WhatsApp notifications.
 */
import React, { useMemo, useState } from "react";
import {
  Mail,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useSiteSettings } from "../../context/SiteSettingsContext";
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

function checkDeliveryActive(
  enabledVal?: string,
  startStr?: string,
  endStr?: string
): boolean {
  if (enabledVal !== "true") return false;
  if (!startStr || !endStr) return true;

  const [startH, startM] = startStr.split(":").map(Number);
  const [endH, endM] = endStr.split(":").map(Number);
  if (
    Number.isNaN(startH) ||
    Number.isNaN(startM) ||
    Number.isNaN(endH) ||
    Number.isNaN(endM)
  ) {
    return true;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return (
    currentMinutes >= startH * 60 + startM &&
    currentMinutes <= endH * 60 + endM
  );
}

export const OrderForm: React.FC<OrderFormProps> = ({
  items,
  total,
  onBack,
  onSuccess,
}) => {
  const { settings } = useSiteSettings();

  const isDeliveryActive = useMemo(
    () =>
      checkDeliveryActive(
        settings.delivery_enabled,
        settings.delivery_hours_start,
        settings.delivery_hours_end
      ),
    [
      settings.delivery_enabled,
      settings.delivery_hours_start,
      settings.delivery_hours_end,
    ]
  );

  const [form, setForm] = useState<OrderInfo>({
    firstName: "",
    lastName: "",
    address: "",
    phone: "",
    email: "",
    deliveryMethod: "pickup",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderResult, setOrderResult] = useState<{
    orderId?: number;
    status?: string;
    emailSent?: boolean;
    whatsappSent?: boolean;
    whatsappUrl: string;
    mailtoUrl: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const effectiveMethod = isDeliveryActive ? form.deliveryMethod : "pickup";
    if (
      effectiveMethod === "shipping" &&
      (!form.address.trim() || form.address.trim().length < 5)
    ) {
      setErrorMsg("Por favor ingresá una dirección válida para el envío.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await createOrder({
        ...form,
        deliveryMethod: effectiveMethod,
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
        status: res.status || "in_preparation",
        emailSent: res.emailSent,
        whatsappSent: res.whatsappSent,
        whatsappUrl: res.whatsappUrl,
        mailtoUrl: res.mailtoUrl,
      });
    } catch (err: unknown) {
      const serverErr = (
        err as { response?: { data?: { error?: string } } }
      )?.response?.data?.error;
      setErrorMsg(
        serverErr ||
          "No se pudo procesar el pedido en este momento. Intentá nuevamente."
      );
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
            ¡Pedido Confirmado{orderResult.orderId ? ` #${orderResult.orderId}` : ""}!
          </h3>
          <p className="text-xs font-semibold text-rose mt-1">
            Estado actual: En preparación
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Enviamos el detalle de tu compra (con imágenes, total y datos de
            contacto) a <strong>{form.email}</strong> y una notificación por
            WhatsApp a <strong>{form.phone}</strong>.
          </p>
        </div>

        <div className="bg-pastel-pink/50 border border-blush/50 rounded-lg p-3 text-xs text-gray-700 text-left space-y-1">
          <p>
            <strong>Próximos pasos:</strong> Estamos preparando tu pedido
            artesanalmente.
          </p>
          <p>
            <strong>Retiro en local:</strong> {settings.address} (
            {settings.hours})
          </p>
        </div>

        <div className="space-y-2.5">
          <a
            href={orderResult.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onSuccess}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors"
          >
            <MessageCircle size={17} />
            Escribirnos por WhatsApp
          </a>

          <a
            href={orderResult.mailtoUrl}
            onClick={onSuccess}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-rose text-white text-sm font-medium hover:bg-rose/90 transition-colors"
          >
            <Mail size={17} />
            Contactar por Email
          </a>

          <Button
            type="button"
            variant="outline"
            onClick={onSuccess}
            className="w-full"
          >
            Finalizar y Volver a la Tienda
          </Button>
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
        <Label htmlFor="order-phone">Teléfono (WhatsApp)</Label>
        <Input
          id="order-phone"
          type="tel"
          placeholder="+54 9 11 ..."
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
              form.deliveryMethod === "pickup" || !isDeliveryActive
                ? "bg-rose text-white border-rose"
                : "bg-white text-gray-700 border-blush"
            }`}
          >
            Retiro en Local
          </button>
          <button
            type="button"
            disabled={!isDeliveryActive}
            onClick={() => {
              if (isDeliveryActive) {
                setForm({ ...form, deliveryMethod: "shipping" });
              }
            }}
            className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
              !isDeliveryActive
                ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                : form.deliveryMethod === "shipping"
                ? "bg-rose text-white border-rose"
                : "bg-white text-gray-700 border-blush"
            }`}
          >
            Envío a Domicilio
          </button>
        </div>
        {!isDeliveryActive && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
            <AlertCircle size={13} className="shrink-0" />
            El envío a domicilio no se encuentra disponible actualmente. Solo
            retiro en local.
          </p>
        )}
      </div>

      {isDeliveryActive && form.deliveryMethod === "shipping" && (
        <div>
          <Label htmlFor="order-address">Dirección de Entrega</Label>
          <Input
            id="order-address"
            placeholder="Calle, altura, piso/depto"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
            className="mt-1"
          />
        </div>
      )}

      {errorMsg && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="pt-3 border-t border-blush/40 flex items-center justify-between text-sm font-bold">
        <span>Total a pagar:</span>
        <span className="text-lg text-gold-dark">${total.toFixed(2)}</span>
      </div>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? "Procesando pedido..." : "Confirmar Pedido"}
      </Button>
    </form>
  );
};
