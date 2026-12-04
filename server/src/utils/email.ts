/**
 * Email (mailto:) URL Generator
 * 
 * Generates a mailto: URL with pre-filled subject and body
 * containing the order details. When clicked, it opens the user's
 * default email client with the order ready to send.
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
 * Generates a mailto: URL with formatted order details.
 * @param bakeryEmail - Bakery's email address (recipient)
 * @param orderInfo - Customer's personal information
 * @param items - Array of cart items with name, quantity, and price
 * @param total - Order total amount
 * @returns Full mailto: URL string
 */
export function generateMailtoUrl(
  bakeryEmail: string,
  orderInfo: OrderInfo,
  items: CartItem[],
  total: number
): string {
  // Build the email subject
  const subject = `New Order from ${orderInfo.firstName} ${orderInfo.lastName} — Analia Pasteleria`;

  // Build the email body
  const itemLines = items
    .map((i) => `  • ${i.name} x${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`)
    .join("\n");

  const deliveryText =
    orderInfo.deliveryMethod === "pickup"
      ? "In-store pickup"
      : "Shipping";

  const body = `New Order — Analia Pasteleria
================================

Customer Information:
  Name: ${orderInfo.firstName} ${orderInfo.lastName}
  Phone: ${orderInfo.phone}
  Email: ${orderInfo.email}
  Delivery: ${deliveryText}
${orderInfo.deliveryMethod === "shipping" ? `  Address: ${orderInfo.address}\n` : ""}
Order Items:
${itemLines}

================================
Total: $${total.toFixed(2)}

Thank you for your order!`;

  // Build mailto URL with CC to customer
  return `mailto:${bakeryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}&cc=${encodeURIComponent(orderInfo.email)}`;
}
