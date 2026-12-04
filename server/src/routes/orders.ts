/**
 * Orders API Routes
 * 
 * POST /api/orders   — Create a new order with customer info and line items
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { generateWhatsAppUrl } from "../utils/whatsapp";
import { generateMailtoUrl } from "../utils/email";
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

export async function ordersRoutes(fastify: FastifyInstance) {
  /**
   * POST /api/orders
   * Creates a new order in the database.
   * Returns the order ID and generated WhatsApp/Email URLs for the customer.
   */
  fastify.post("/orders", async (request, reply) => {
    const orderData = request.body as OrderPayload;

    // Validate required fields
    if (
      !orderData.firstName ||
      !orderData.lastName ||
      !orderData.phone ||
      !orderData.email ||
      !orderData.items?.length
    ) {
      return reply.status(400).send({
        error: "First name, last name, phone, email, and at least one item are required",
      });
    }

    try {
      // Create the order with its line items in a transaction
      const order = await prisma.order.create({
        data: {
          firstName: orderData.firstName,
          lastName: orderData.lastName,
          address: orderData.address || "",
          phone: orderData.phone,
          email: orderData.email,
          deliveryMethod: orderData.deliveryMethod,
          total: orderData.total,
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

      // Generate WhatsApp and mailto URLs for the customer
      // PLACEHOLDER: Replace phone number with actual bakery WhatsApp number
      const whatsappUrl = generateWhatsAppUrl(
        "+5491112345678", // TODO: Replace with actual bakery phone
        orderData,
        orderData.items,
        orderData.total
      );

      const mailtoUrl = generateMailtoUrl(
        "info@analiapasteleria.com", // TODO: Replace with actual bakery email
        orderData,
        orderData.items,
        orderData.total
      );

      return reply.status(201).send({
        orderId: order.id,
        message: "Order created successfully",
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
