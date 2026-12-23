/**
 * Email Service & URL Generator
 *
 * - Sends aesthetic HTML order confirmation emails to customers (with product images,
 *   itemized details, total amount due, and bakery contact information).
 * - Sends 6-digit password recovery emails for admin/staff accounts.
 * - Generates fallback mailto: URLs.
 */

import fs from "fs";
import path from "path";

interface OrderInfo {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  deliveryMethod: "pickup" | "shipping";
}

interface CartItem {
  productId?: number;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface BakeryContactInfo {
  bakeryName: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente de confirmación",
  in_preparation: "En preparación",
  ready_for_pickup: "Listo para retirar",
  shipped: "En camino",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveLocalImagePath(imagePath?: string): string | null {
  if (!imagePath) return null;
  if (imagePath.startsWith("/uploads/")) {
    const candidate = path.join(
      __dirname,
      "../../uploads",
      path.basename(imagePath)
    );
    return fs.existsSync(candidate) ? candidate : null;
  }
  if (imagePath.startsWith("/img/")) {
    const candidate = path.join(
      __dirname,
      "../../../client/public/img",
      path.basename(imagePath)
    );
    return fs.existsSync(candidate) ? candidate : null;
  }
  return null;
}

/**
 * Generates a mailto: URL with formatted order details.
 */
export function generateMailtoUrl(
  bakeryEmail: string,
  orderInfo: OrderInfo,
  items: CartItem[],
  total: number
): string {
  const subject = `Nuevo Pedido de ${orderInfo.firstName} ${orderInfo.lastName} — Analia Pasteleria`;

  const itemLines = items
    .map(
      (i) =>
        `  • ${i.name} x${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`
    )
    .join("\n");

  const deliveryText =
    orderInfo.deliveryMethod === "pickup"
      ? "Retiro en local"
      : "Envío a domicilio";

  const body = `Nuevo Pedido — Analia Pasteleria
================================

Datos del Cliente:
  Nombre: ${orderInfo.firstName} ${orderInfo.lastName}
  Teléfono: ${orderInfo.phone}
  Email: ${orderInfo.email}
  Entrega: ${deliveryText}
${orderInfo.deliveryMethod === "shipping" ? `  Dirección: ${orderInfo.address}\n` : ""}
Productos:
${itemLines}

================================
Total: $${total.toFixed(2)}

¡Gracias por tu compra!`;

  return `mailto:${bakeryEmail}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}&cc=${encodeURIComponent(orderInfo.email)}`;
}

/**
 * Sends an aesthetic HTML confirmation email to the customer with purchased products,
 * product images (embedded via CID when local), total amount due, and bakery contact info.
 */
export async function sendOrderConfirmationEmail(params: {
  orderId: number;
  status: string;
  orderInfo: OrderInfo;
  items: CartItem[];
  total: number;
  bakeryContact: BakeryContactInfo;
}): Promise<{ sent: boolean; simulated: boolean }> {
  const { orderId, status, orderInfo, items, total, bakeryContact } = params;

  const attachments: { filename: string; path: string; cid: string }[] = [];
  const publicOrigin = (process.env.PUBLIC_APP_URL || "").replace(/\/$/, "");

  const itemRowsHtml = items
    .map((item, idx) => {
      const subtotal = (item.price * item.quantity).toFixed(2);
      const localPath = resolveLocalImagePath(item.image);
      let imgTag = "";

      if (localPath) {
        const cid = `order-${orderId}-item-${idx}@analiapasteleria`;
        attachments.push({
          filename: path.basename(localPath),
          path: localPath,
          cid,
        });
        imgTag = `<img src="cid:${cid}" alt="${escapeHtml(item.name)}" width="64" height="64" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid #FFC1D6;display:block;" />`;
      } else if (item.image && /^https?:\/\//i.test(item.image)) {
        imgTag = `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" width="64" height="64" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid #FFC1D6;display:block;" />`;
      } else if (item.image && publicOrigin) {
        imgTag = `<img src="${escapeHtml(publicOrigin + item.image)}" alt="${escapeHtml(item.name)}" width="64" height="64" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid #FFC1D6;display:block;" />`;
      } else {
        imgTag = `<div style="width:64px;height:64px;border-radius:8px;background:#FFF0F5;border:1px solid #FFC1D6;text-align:center;line-height:64px;font-size:22px;">🎂</div>`;
      }

      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #FFE4EE;width:76px;vertical-align:middle;">
            ${imgTag}
          </td>
          <td style="padding:12px 8px;border-bottom:1px solid #FFE4EE;vertical-align:middle;">
            <div style="font-size:14px;font-weight:600;color:#1F2937;">${escapeHtml(item.name)}</div>
            <div style="font-size:12px;color:#6B7280;margin-top:2px;">Cantidad: ${item.quantity} × $${item.price.toFixed(2)}</div>
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #FFE4EE;text-align:right;vertical-align:middle;font-size:14px;font-weight:600;color:#9E7C2F;white-space:nowrap;">
            $${subtotal}
          </td>
        </tr>`;
    })
    .join("");

  const deliveryLabel =
    orderInfo.deliveryMethod === "pickup"
      ? "Retiro en Local"
      : "Envío a Domicilio";
  const statusLabel = ORDER_STATUS_LABELS[status] || "En preparación";

  const html = `
  <!DOCTYPE html>
  <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Confirmación de Pedido #${orderId} — ${escapeHtml(bakeryContact.bakeryName)}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#FFF0F5;font-family:'Inter',Arial,Helvetica,sans-serif;color:#374151;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF0F5;padding:32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;border:1px solid #FFC1D6;overflow:hidden;box-shadow:0 8px 24px rgba(244,143,177,0.14);">
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#FFF0F5 0%,#FFE0EC 100%);padding:28px 32px;text-align:center;border-bottom:1px solid #FFC1D6;">
                  <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#9E7C2F;font-weight:700;">
                    Pastelería Artesanal de Autor
                  </p>
                  <h1 style="margin:8px 0 4px;font-size:26px;color:#111827;font-weight:700;">
                    ${escapeHtml(bakeryContact.bakeryName)}
                  </h1>
                  <p style="margin:0;font-size:14px;color:#F48FB1;font-weight:600;">
                    ¡Gracias por tu pedido, ${escapeHtml(orderInfo.firstName)}!
                  </p>
                </td>
              </tr>

              <!-- Order Summary Banner -->
              <tr>
                <td style="padding:24px 32px 16px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FFF8FA;border:1px solid #FFC1D6;border-radius:12px;padding:16px;">
                    <tr>
                      <td style="padding:4px 8px;">
                        <div style="font-size:11px;text-transform:uppercase;color:#6B7280;letter-spacing:1px;">Pedido</div>
                        <div style="font-size:18px;font-weight:700;color:#111827;">#${orderId}</div>
                      </td>
                      <td style="padding:4px 8px;text-align:right;">
                        <div style="font-size:11px;text-transform:uppercase;color:#6B7280;letter-spacing:1px;">Estado actual</div>
                        <span style="display:inline-block;margin-top:4px;padding:4px 12px;border-radius:999px;background:#F48FB1;color:#FFFFFF;font-size:12px;font-weight:600;">
                          ${escapeHtml(statusLabel)}
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Products -->
              <tr>
                <td style="padding:8px 32px 16px;">
                  <h2 style="margin:0 0 12px;font-size:15px;font-weight:700;color:#111827;border-bottom:2px solid #FFF0F5;padding-bottom:8px;">
                    Detalle de tu Compra
                  </h2>
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                    ${itemRowsHtml}
                  </table>

                  <!-- Total -->
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;">
                    <tr>
                      <td style="font-size:15px;font-weight:700;color:#111827;">Total a pagar</td>
                      <td style="text-align:right;font-size:22px;font-weight:800;color:#9E7C2F;">$${total.toFixed(2)}</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Delivery & Next Steps -->
              <tr>
                <td style="padding:8px 32px 24px;">
                  <div style="background:#FFF0F5;border-radius:12px;padding:16px 20px;border:1px solid #FFC1D6;">
                    <h3 style="margin:0 0 8px;font-size:14px;font-weight:700;color:#111827;">
                      Entrega y Próximos Pasos
                    </h3>
                    <p style="margin:0 0 6px;font-size:13px;color:#374151;">
                      <strong>Modalidad:</strong> ${escapeHtml(deliveryLabel)}
                    </p>
                    ${
                      orderInfo.deliveryMethod === "shipping" && orderInfo.address
                        ? `<p style="margin:0 0 6px;font-size:13px;color:#374151;"><strong>Dirección:</strong> ${escapeHtml(orderInfo.address)}</p>`
                        : `<p style="margin:0 0 6px;font-size:13px;color:#374151;"><strong>Dirección de retiro:</strong> ${escapeHtml(bakeryContact.address)}</p>`
                    }
                    <p style="margin:0;font-size:13px;color:#4B5563;">
                      Estamos preparando tus delicias artesanalmente. Te avisaremos por WhatsApp al <strong>${escapeHtml(orderInfo.phone)}</strong> cuando esté listo.
                    </p>
                  </div>
                </td>
              </tr>

              <!-- Bakery Contact Footer -->
              <tr>
                <td style="background:#FDF2F6;padding:20px 32px;border-top:1px solid #FFC1D6;text-align:center;">
                  <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#9E7C2F;text-transform:uppercase;letter-spacing:1px;">
                    Información de Contacto
                  </p>
                  <p style="margin:0 0 4px;font-size:12px;color:#4B5563;">
                    📍 ${escapeHtml(bakeryContact.address)}
                  </p>
                  <p style="margin:0 0 4px;font-size:12px;color:#4B5563;">
                    🕒 ${escapeHtml(bakeryContact.hours)}
                  </p>
                  <p style="margin:0;font-size:12px;color:#4B5563;">
                    📞 ${escapeHtml(bakeryContact.phone)} · 💬 WhatsApp: ${escapeHtml(bakeryContact.whatsapp)} · ✉️ ${escapeHtml(bakeryContact.email)}
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;

  const textItems = items
    .map(
      (i) =>
        `• ${i.name} x${i.quantity} — $${(i.price * i.quantity).toFixed(2)}`
    )
    .join("\n");

  const text = `¡Gracias por tu pedido en ${bakeryContact.bakeryName}!
Pedido #${orderId} — Estado: ${statusLabel}

Productos:
${textItems}

Total a pagar: $${total.toFixed(2)}
Modalidad: ${deliveryLabel}
${
  orderInfo.deliveryMethod === "pickup"
    ? `Retiro en: ${bakeryContact.address}`
    : `Dirección: ${orderInfo.address}`
}

Contacto:
${bakeryContact.address}
Horarios: ${bakeryContact.hours}
Tel: ${bakeryContact.phone} | WhatsApp: ${bakeryContact.whatsapp} | Email: ${bakeryContact.email}`;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom =
    process.env.SMTP_FROM ||
    `${bakeryContact.bakeryName} <${bakeryContact.email}>`;

  if (smtpHost && smtpUser && smtpPass) {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: orderInfo.email,
      replyTo: bakeryContact.email,
      subject: `Confirmación de Pedido #${orderId} — ${bakeryContact.bakeryName}`,
      text,
      html,
      attachments,
    });

    return { sent: true, simulated: false };
  }

  // Local development fallback when SMTP credentials are not configured
  console.info(
    `[Order Email Simulated] To: ${orderInfo.email} | Order #${orderId} | Total: $${total.toFixed(
      2
    )} | Attachments: ${attachments.length}`
  );
  return { sent: false, simulated: true };
}

/**
 * Sends a password recovery email containing a random 6-digit verification code.
 */
export async function sendPasswordRecoveryEmail(
  toEmail: string,
  userName: string,
  code: string
): Promise<void> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom =
    process.env.SMTP_FROM || "Analia Pasteleria <no-reply@analiapasteleria.com>";

  if (smtpHost && smtpUser && smtpPass) {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: "Código de recuperación de contraseña — Analia Pasteleria",
      text: `Hola ${userName},\n\nTu código de verificación de 6 dígitos es: ${code}\n\nEste código expira en 15 minutos.\nSi no solicitaste este cambio, podés ignorar este mensaje.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #FFF0F5; border-radius: 12px;">
          <h2 style="color: #F48FB1; margin-top: 0;">Analia Pasteleria</h2>
          <p style="color: #333;">Hola <strong>${escapeHtml(userName)}</strong>,</p>
          <p style="color: #555;">Usá el siguiente código de 6 dígitos para acceder a la configuración y actualizar tu contraseña:</p>
          <div style="background: #fff; border: 1px solid #FFC1D6; border-radius: 8px; padding: 16px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #333; margin: 16px 0;">
            ${escapeHtml(code)}
          </div>
          <p style="color: #777; font-size: 12px;">Este código expira en 15 minutos.</p>
        </div>
      `,
    });
    return;
  }

  console.info(
    `[Password Recovery] 6-digit code for ${toEmail} (${userName}): ${code}`
  );
}
