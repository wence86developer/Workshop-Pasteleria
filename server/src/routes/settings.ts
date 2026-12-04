/**
 * Site Settings & Promotional Banners API Routes
 *
 * GET  /api/settings/public  — Public key-value settings for storefront
 * GET  /api/settings         — All settings (admin/editor)
 * PUT  /api/settings         — Bulk upsert settings
 *
 * GET    /api/promotions     — List banners (public with ?active=true)
 * POST   /api/promotions     — Create promotion banner
 * PUT    /api/promotions/:id — Update promotion banner
 * DELETE /api/promotions/:id — Delete promotion banner
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();

export async function settingsRoutes(fastify: FastifyInstance) {
  // Public settings for storefront
  fastify.get("/settings/public", async (_request, reply) => {
    try {
      const settings = await prisma.siteSetting.findMany();
      const map: Record<string, string> = {};
      for (const s of settings) {
        map[s.key] = s.value;
      }
      return reply.send(map);
    } catch (error) {
      fastify.log.error(error);
      return reply
        .status(500)
        .send({ error: "Error al obtener configuración pública." });
    }
  });

  fastify.get(
    "/settings",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (_request, reply) => {
      try {
        const settings = await prisma.siteSetting.findMany({
          orderBy: { group: "asc" },
        });
        return reply.send(settings);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al obtener configuración." });
      }
    }
  );

  fastify.put(
    "/settings",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const body = request.body as {
        settings: { key: string; value: string; group?: string }[];
      };

      if (!body.settings?.length) {
        return reply
          .status(400)
          .send({ error: "Se requiere una lista de configuraciones." });
      }

      try {
        await prisma.$transaction(
          body.settings.map((s) =>
            prisma.siteSetting.upsert({
              where: { key: s.key },
              update: { value: s.value, ...(s.group ? { group: s.group } : {}) },
              create: {
                key: s.key,
                value: s.value,
                group: s.group || "general",
              },
            })
          )
        );

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "settings",
          details: `Configuración del sitio actualizada (${body.settings.length} campo(s))`,
        });

        return reply.send({ message: "Configuración guardada correctamente." });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al guardar configuración." });
      }
    }
  );

  // Promotional Banners / Home Slider
  fastify.get("/promotions", async (request, reply) => {
    const { active } = request.query as { active?: string };
    try {
      const banners = await prisma.promotionBanner.findMany({
        where: active === "true" ? { isActive: true } : undefined,
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
      return reply.send(banners);
    } catch (error) {
      fastify.log.error(error);
      return reply
        .status(500)
        .send({ error: "Error al obtener promociones." });
    }
  });

  fastify.post(
    "/promotions",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const body = request.body as {
        title: string;
        subtitle?: string;
        imageUrl: string;
        linkUrl?: string;
        buttonText?: string;
        isActive?: boolean;
        sortOrder?: number;
      };

      if (!body.title || !body.imageUrl) {
        return reply
          .status(400)
          .send({ error: "El título y la imagen son obligatorios." });
      }

      try {
        const banner = await prisma.promotionBanner.create({
          data: {
            title: body.title,
            subtitle: body.subtitle || "",
            imageUrl: body.imageUrl,
            linkUrl: body.linkUrl || "/shop",
            buttonText: body.buttonText || "Ver más",
            isActive: body.isActive ?? true,
            sortOrder: body.sortOrder ?? 0,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "promotion",
          entityId: banner.id,
          details: `Promoción creada: "${banner.title}"`,
        });

        return reply.status(201).send(banner);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al crear promoción." });
      }
    }
  );

  fastify.put(
    "/promotions/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as Partial<{
        title: string;
        subtitle: string;
        imageUrl: string;
        linkUrl: string;
        buttonText: string;
        isActive: boolean;
        sortOrder: number;
      }>;

      try {
        const banner = await prisma.promotionBanner.update({
          where: { id: parseInt(id, 10) },
          data: body,
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "promotion",
          entityId: banner.id,
          details: `Promoción actualizada: "${banner.title}"`,
        });

        return reply.send(banner);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar promoción." });
      }
    }
  );

  fastify.delete(
    "/promotions/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const deleted = await prisma.promotionBanner.delete({
          where: { id: parseInt(id, 10) },
        });
        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "delete",
          entity: "promotion",
          entityId: id,
          details: `Promoción eliminada: "${deleted.title}"`,
        });
        return reply.send({ message: "Promoción eliminada." });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al eliminar promoción." });
      }
    }
  );
}
