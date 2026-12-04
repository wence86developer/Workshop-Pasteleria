/**
 * WhatsApp URL Generator
 * 
 * Generates a WhatsApp Web URL (wa.me) with a pre-formatted order message.
 * This provides the same user experience as the Business API without
 * requiring API credentials.
 * 
 * Upgrade path: Replace this function with Meta Cloud API calls
 * when WhatsApp Business credentials are available.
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

/**
 * Generates a wa.me URL that opens WhatsApp with the order details pre-filled.
 * @param bakeryPhone - Bakery's WhatsApp phone number (e.g., "+5491112345678")
 * @param orderInfo - Customer's personal information
 * @param items - Array of cart items with name, quantity, and price
 * @param total - Order total amount
 * @returns Full wa.me URL string
 */
export function generateWhatsAppUrl(
  bakeryPhone: string,
  orderInfo: OrderInfo,
  items: CartItem[],
  total: number
): string {
  // Build the formatted order message
  const itemLines = items
    .map((i) => `• ${i.name} x${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`)
    .join("\n");

  const deliveryText =
    orderInfo.deliveryMethod === "pickup"
      ? "🏪 In-store pickup"
      : "🚚 Shipping";

  const message = `🎂 *New Order — Analia Pasteleria*
━━━━━━━━━━━━━━━━━━━━━━
*Customer:* ${orderInfo.firstName} ${orderInfo.lastName}
*Phone:* ${orderInfo.phone}
*Email:* ${orderInfo.email}
*Delivery:* ${deliveryText}
${orderInfo.deliveryMethod === "shipping" ? `*Address:* ${orderInfo.address}\n` : ""}
*Items:*
${itemLines}

━━━━━━━━━━━━━━━━━━━━━━
*Total: $${total.toFixed(2)}*

Thank you for your order! 🎉`;

  // Clean phone number (remove non-digits) and build URL
  const cleanPhone = bakeryPhone.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
