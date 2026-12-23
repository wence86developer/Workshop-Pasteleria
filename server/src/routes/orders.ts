/**
 * Orders API Routes
 *
 * POST  /api/orders            — Create a new order, validate delivery availability, send Email + WhatsApp
 * GET   /api/orders            — List orders (Admin / Editor / Order Manager)
 * PATCH /api/orders/:id/status — Update order status & notify customer via WhatsApp
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import {
  generateWhatsAppUrl,
  sendCustomerWhatsAppNotification,
} from "../utils/whatsapp";
import {
  generateMailtoUrl,
  sendOrderConfirmationEmail,
} from "../utils/email";
import { authenticate, requireRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();

/** Shape of a cart item sent from the frontend */
interface CartItemPayload {
  productId: number;
  quantity: number;
  price: number;
  name: string;
}

/** Shape of customer order information */
interface OrderPayload {
  firstName: string;
  lastName: string;
  address: string;
  phone: string;
  email: string;
  deliveryMethod: "pickup" | "shipping";
  items: CartItemPayload[];
  total: number;
}

/**
 * Checks whether home delivery is currently active based on SiteSetting.
 * Defaults to inactive ("false") when not explicitly enabled.
 */
function isDeliveryCurrentlyActive(settingsMap: Map<string, string>): boolean {
  const enabled = settingsMap.get("delivery_enabled") === "true";
  if (!enabled) return false;

  const startStr = settingsMap.get("delivery_hours_start")?.trim();
  const endStr = settingsMap.get("delivery_hours_end")?.trim();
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

  // Evaluate in Argentina local time (America/Argentina/Buenos_Aires)
  const nowParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date());
  const hour = Number(nowParts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(nowParts.find((p) => p.type === "minute")?.value ?? 0);

  const currentMinutes = hour * 60 + minute;
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}

export async function ordersRoutes(fastify: FastifyInstance) {
  /**
   * POST /api/orders
   * Creates a new order in the database, validates delivery availability and address,
   * and sends confirmation Email + WhatsApp notification to the customer.
   */
  fastify.post("/orders", async (request, reply) => {
    const orderData = request.body as OrderPayload;

    // Validate required customer fields
    if (
      !orderData.firstName?.trim() ||
      !orderData.lastName?.trim() ||
      !orderData.phone?.trim() ||
      !orderData.email?.trim() ||
      !orderData.items?.length
    ) {
      return reply.status(400).send({
        error:
          "Nombre, apellido, teléfono, email y al menos un producto son obligatorios.",
      });
    }

    try {
      // Load site settings for delivery validation & bakery contact info
      const siteSettings = await prisma.siteSetting.findMany({
        where: {
          key: {
            in: [
              "bakery_name",
              "whatsapp_number",
              "email",
              "phone",
              "address",
              "hours",
              "delivery_enabled",
              "delivery_hours_start",
              "delivery_hours_end",
            ],
          },
        },
      });
      const settingsMap = new Map(siteSettings.map((s) => [s.key, s.value]));

      // Validate home delivery availability & address
      if (orderData.deliveryMethod === "shipping") {
        if (!isDeliveryCurrentlyActive(settingsMap)) {
          return reply.status(400).send({
            error:
              "El envío a domicilio no se encuentra disponible en este momento. Por favor seleccioná Retiro en Local.",
          });
        }
        if (!orderData.address?.trim() || orderData.address.trim().length < 5) {
          return reply.status(400).send({
            error: "Por favor ingresá una dirección de entrega válida.",
          });
        }
      }

      // Fetch real product images & names from DB
      const productIds = orderData.items.map((i) => i.productId);
      const dbProducts = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true, image: true },
      });
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      const initialStatus = "in_preparation";

      // Create the order with its line items
      const order = await prisma.order.create({
        data: {
          firstName: orderData.firstName.trim(),
          lastName: orderData.lastName.trim(),
          address: orderData.address?.trim() || "",
          phone: orderData.phone.trim(),
          email: orderData.email.trim(),
          deliveryMethod:
            orderData.deliveryMethod === "shipping" ? "shipping" : "pickup",
          total: orderData.total,
          status: initialStatus,
          items: {
            create: orderData.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: { items: true },
      });

      const bakeryName =
        settingsMap.get("bakery_name")?.trim() || "Analia Pasteleria";
      const bakeryWhatsapp =
        settingsMap.get("whatsapp_number")?.trim() || "+5491158679980";
      const bakeryEmail =
        settingsMap.get("email")?.trim() || "info@analiapasteleria.com";
      const bakeryPhone =
        settingsMap.get("phone")?.trim() || bakeryWhatsapp;
      const bakeryAddress =
        settingsMap.get("address")?.trim() ||
        "Av. Presidente Castillo 1518, San Fernando del Valle de Catamarca";
      const bakeryHours =
        settingsMap.get("hours")?.trim() ||
        "Martes a Sábados: 9:00 hs - 20:00 hs";

      const enrichedItems = orderData.items.map((item) => {
        const dbProd = productMap.get(item.productId);
        return {
          productId: item.productId,
          name: dbProd?.name || item.name,
          quantity: item.quantity,
          price: item.price,
          image: dbProd?.image || "",
        };
      });

      // Dispatch customer Email and WhatsApp notifications safely
      let emailResult = { sent: false, simulated: true };
      let whatsappResult = { sent: false, simulated: true, message: "" };

      try {
        emailResult = await sendOrderConfirmationEmail({
          orderId: order.id,
          status: initialStatus,
          orderInfo: orderData,
          items: enrichedItems,
          total: orderData.total,
          bakeryContact: {
            bakeryName,
            email: bakeryEmail,
            phone: bakeryPhone,
            whatsapp: bakeryWhatsapp,
            address: bakeryAddress,
            hours: bakeryHours,
          },
        });
      } catch (emailErr) {
        fastify.log.error(emailErr, "Order confirmation email failed");
      }

      try {
        whatsappResult = await sendCustomerWhatsAppNotification({
          orderId: order.id,
          status: initialStatus,
          orderInfo: orderData,
          items: enrichedItems,
          total: orderData.total,
          bakeryName,
          bakeryAddress,
          bakeryHours,
          bakeryPhone,
        });
      } catch (waErr) {
        fastify.log.error(waErr, "Order confirmation WhatsApp failed");
      }

      const whatsappUrl = generateWhatsAppUrl(
        bakeryWhatsapp,
        orderData,
        orderData.items,
        orderData.total
      );

      const mailtoUrl = generateMailtoUrl(
        bakeryEmail,
        orderData,
        orderData.items,
        orderData.total
      );

      return reply.status(201).send({
        orderId: order.id,
        status: initialStatus,
        message: "Order created successfully",
        emailSent: emailResult.sent,
        whatsappSent: whatsappResult.sent,
        whatsappUrl,
        mailtoUrl,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to create order" });
    }
  });

  /**
   * GET /api/orders (Admin / Editor / Order Manager)
   */
  fastify.get(
    "/orders",
    {
      preHandler: [
        authenticate,
        requireRole("admin", "editor", "order_manager"),
      ],
    },
    async (request, reply) => {
      const { status, search } = request.query as {
        status?: string;
        search?: string;
      };

      try {
        const where: Record<string, unknown> = {};
        if (status && status !== "all") where.status = status;
        if (search) {
          where.OR = [
            { firstName: { contains: search } },
            { lastName: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
          ];
        }

        const orders = await prisma.order.findMany({
          where,
          include: {
            items: {
              include: {
                product: { select: { id: true, name: true, image: true } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        });

        return reply.send(orders);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al listar pedidos." });
      }
    }
  );

  /**
   * PATCH /api/orders/:id/status (Admin / Editor / Order Manager)
   */
  fastify.patch(
    "/orders/:id/status",
    {
      preHandler: [
        authenticate,
        requireRole("admin", "editor", "order_manager"),
      ],
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { status, notes } = request.body as {
        status: string;
        notes?: string;
      };

      const validStatuses = [
        "pending",
        "in_preparation",
        "ready_for_pickup",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (!validStatuses.includes(status)) {
        return reply.status(400).send({ error: "Estado de pedido inválido." });
      }

      try {
        const updated = await prisma.order.update({
          where: { id: parseInt(id, 10) },
          data: {
            status,
            ...(notes !== undefined ? { notes } : {}),
          },
          include: {
            items: {
              include: {
                product: { select: { id: true, name: true, image: true } },
              },
            },
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "status_change",
          entity: "order",
          entityId: updated.id,
          details: `Pedido #${updated.id} (${updated.firstName} ${updated.lastName}) → ${status}`,
        });

        // Notify customer on status update via WhatsApp
        try {
          const settings = await prisma.siteSetting.findMany({
            where: {
              key: {
                in: ["bakery_name", "address", "hours", "phone", "whatsapp_number"],
              },
            },
          });
          const sMap = new Map(settings.map((s) => [s.key, s.value]));
          await sendCustomerWhatsAppNotification({
            orderId: updated.id,
            status: updated.status,
            orderInfo: {
              firstName: updated.firstName,
              lastName: updated.lastName,
              phone: updated.phone,
              email: updated.email,
              address: updated.address,
              deliveryMethod:
                updated.deliveryMethod === "shipping" ? "shipping" : "pickup",
            },
            items: updated.items.map((item) => ({
              name: item.product?.name || `Producto #${item.productId}`,
              quantity: item.quantity,
              price: item.price,
            })),
            total: updated.total,
            bakeryName: sMap.get("bakery_name") || "Analia Pasteleria",
            bakeryAddress:
              sMap.get("address") ||
              "Av. Presidente Castillo 1518, San Fernando del Valle de Catamarca",
            bakeryHours:
              sMap.get("hours") || "Martes a Sábados: 9:00 hs - 20:00 hs",
            bakeryPhone:
              sMap.get("phone") || sMap.get("whatsapp_number") || "+5491158679980",
          });
        } catch (waErr) {
          fastify.log.error(waErr, "Status update WhatsApp notification failed");
        }

        return reply.send(updated);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar estado del pedido." });
      }
    }
  );
}
