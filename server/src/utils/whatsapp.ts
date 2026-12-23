/**
 * WhatsApp Service & URL Generator
 *
 * - Sends automated WhatsApp notifications to the customer's registered phone number
 *   via Meta WhatsApp Cloud API when credentials (`WHATSAPP_CLOUD_TOKEN` &
 *   `WHATSAPP_PHONE_NUMBER_ID`) are configured, with a structured local console fallback.
 * - Generates fallback wa.me URLs.
 */

interface OrderInfo {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  deliveryMethod: "pickup" | "shipping";
}

interface CartItem {
  name: string;
  quantity: number;
  price: number;
}

const STATUS_META: Record<string, { label: string; nextSteps: string }> = {
  pending: {
    label: "Pendiente de confirmación",
    nextSteps:
      "Revisaremos tu pedido a la brevedad y te avisaremos cuando pase a preparación.",
  },
  in_preparation: {
    label: "En preparación",
    nextSteps:
      "Nuestro equipo ya está preparando tu pedido artesanalmente. Te escribiremos apenas esté listo para retirar.",
  },
  ready_for_pickup: {
    label: "Listo para retirar",
    nextSteps:
      "Podés pasar a retirar tu pedido por nuestro local dentro de nuestro horario de atención.",
  },
  shipped: {
    label: "En camino",
    nextSteps: "Tu pedido ya salió hacia la dirección indicada.",
  },
  delivered: {
    label: "Entregado",
    nextSteps: "¡Gracias por elegirnos! Esperamos que lo disfrutes.",
  },
  cancelled: {
    label: "Cancelado",
    nextSteps:
      "Si tenés alguna consulta sobre este pedido, respondé a este mensaje.",
  },
};

/**
 * Normalizes a phone number to digits-only format for WhatsApp APIs.
 */
function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Sends a WhatsApp message to the customer's registered phone number with order details,
 * current order status, and next steps.
 */
export async function sendCustomerWhatsAppNotification(params: {
  orderId: number;
  status: string;
  orderInfo: OrderInfo;
  items: CartItem[];
  total: number;
  bakeryName: string;
  bakeryAddress: string;
  bakeryHours: string;
  bakeryPhone: string;
}): Promise<{ sent: boolean; simulated: boolean; message: string }> {
  const {
    orderId,
    status,
    orderInfo,
    items,
    total,
    bakeryName,
    bakeryAddress,
    bakeryHours,
    bakeryPhone,
  } = params;

  const statusInfo = STATUS_META[status] || STATUS_META.in_preparation;
  const itemLines = items
    .map(
      (i) =>
        `• ${i.name} x${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`
    )
    .join("\n");

  const deliveryText =
    orderInfo.deliveryMethod === "pickup"
      ? `🏪 Retiro en local (${bakeryAddress})`
      : `🚚 Envío a domicilio (${orderInfo.address})`;

  const message = `🎂 *${bakeryName} — Pedido #${orderId}*
━━━━━━━━━━━━━━━━━━━━━━
¡Hola ${orderInfo.firstName}! Recibimos tu pedido.

*Estado actual:* ${statusInfo.label}
*Modalidad:* ${deliveryText}

*Detalle del pedido:*
${itemLines}

*Total a pagar:* $${total.toFixed(2)}

*Próximos pasos:*
${statusInfo.nextSteps}
🕒 Horarios: ${bakeryHours}
📞 Consultas: ${bakeryPhone}`;

  const recipientPhone = normalizePhone(orderInfo.phone);
  const cloudToken = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (cloudToken && phoneNumberId && recipientPhone) {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cloudToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: recipientPhone,
            type: "text",
            text: { body: message },
          }),
        }
      );

      if (response.ok) {
        return { sent: true, simulated: false, message };
      }

      const errorText = await response.text();
      console.error("[WhatsApp Cloud API Error]", response.status, errorText);
      return { sent: false, simulated: false, message };
    } catch (error) {
      console.error("[WhatsApp Cloud API Exception]", error);
      return { sent: false, simulated: false, message };
    }
  }

  // Local development fallback when WhatsApp Cloud API credentials are not configured
  console.info(
    `[WhatsApp Simulated] To: ${orderInfo.phone} (${recipientPhone}) | Order #${orderId} | Status: ${statusInfo.label}\n${message}`
  );
  return { sent: false, simulated: true, message };
}

/**
 * Generates a wa.me URL that opens WhatsApp with the order details pre-filled.
 */
export function generateWhatsAppUrl(
  bakeryPhone: string,
  orderInfo: OrderInfo,
  items: CartItem[],
  total: number
): string {
  const itemLines = items
    .map(
      (i) =>
        `• ${i.name} x${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`
    )
    .join("\n");

  const deliveryText =
    orderInfo.deliveryMethod === "pickup"
      ? "🏪 Retiro en local"
      : "🚚 Envío a domicilio";

  const message = `🎂 *Nuevo Pedido — Analia Pasteleria*
━━━━━━━━━━━━━━━━━━━━━━
*Cliente:* ${orderInfo.firstName} ${orderInfo.lastName}
*Teléfono:* ${orderInfo.phone}
*Email:* ${orderInfo.email}
*Entrega:* ${deliveryText}
${orderInfo.deliveryMethod === "shipping" ? `*Dirección:* ${orderInfo.address}\n` : ""}
*Productos:*
${itemLines}

━━━━━━━━━━━━━━━━━━━━━━
*Total: $${total.toFixed(2)}*

¡Gracias por tu pedido! 🎉`;

  const cleanPhone = bakeryPhone.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
