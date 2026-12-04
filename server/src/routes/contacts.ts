/**
 * Contact & Reservation Messages API Routes
 *
 * POST   /api/contacts      — Public endpoint to save inquiry from ContactSection
 * GET    /api/contacts      — Admin/staff list of messages (filter by status)
 * PATCH  /api/contacts/:id  — Mark as unread/read/responded and update adminNotes
 * DELETE /api/contacts/:id  — Delete message
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();

export async function contactsRoutes(fastify: FastifyInstance) {
  // Public endpoint for storefront ContactSection
  fastify.post("/contacts", async (request, reply) => {
    const body = request.body as {
      name?: string;
      email?: string;
      phone?: string;
      eventType?: string;
      message?: string;
    };

    if (!body.name || !body.email || !body.message) {
      return reply
        .status(400)
        .send({ error: "Nombre, email y mensaje son obligatorios." });
    }

    try {
      const created = await prisma.contactMessage.create({
        data: {
          name: body.name.trim(),
          email: body.email.trim(),
          phone: (body.phone || "").trim(),
          eventType: body.eventType || "Consulta General",
          message: body.message.trim(),
          status: "unread",
        },
      });
      return reply.status(201).send(created);
    } catch (error) {
      fastify.log.error(error);
      return reply
        .status(500)
        .send({ error: "Error al guardar el mensaje de contacto." });
    }
  });

  fastify.get(
    "/contacts",
    {
      preHandler: [
        authenticate,
        requireRole("admin", "editor", "order_manager"),
      ],
    },
    async (request, reply) => {
      const { status } = request.query as { status?: string };
      try {
        const where = status && status !== "all" ? { status } : undefined;
        const messages = await prisma.contactMessage.findMany({
          where,
          orderBy: { createdAt: "desc" },
        });
        return reply.send(messages);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al listar mensajes." });
      }
    }
  );

  fastify.patch(
    "/contacts/:id",
    {
      preHandler: [
        authenticate,
        requireRole("admin", "editor", "order_manager"),
      ],
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { status, adminNotes } = request.body as {
        status?: "unread" | "read" | "responded";
        adminNotes?: string;
      };

      try {
        const updated = await prisma.contactMessage.update({
          where: { id: parseInt(id, 10) },
          data: {
            ...(status ? { status } : {}),
            ...(adminNotes !== undefined ? { adminNotes } : {}),
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "status_change",
          entity: "contact",
          entityId: updated.id,
          details: `Mensaje de ${updated.name} marcado como "${updated.status}"`,
        });

        return reply.send(updated);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar mensaje." });
      }
    }
  );

  fastify.delete(
    "/contacts/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        await prisma.contactMessage.delete({
          where: { id: parseInt(id, 10) },
        });
        return reply.send({ message: "Mensaje eliminado." });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al eliminar mensaje." });
      }
    }
  );
}
