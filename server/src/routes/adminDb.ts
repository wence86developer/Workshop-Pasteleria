/**
 * SQLite Database View API Routes (Admin Only)
 *
 * GET /api/admin/db/tables            — List tables and row counts
 * GET /api/admin/db/tables/:tableName — Paginated rows for an allowlisted table
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth";

const prisma = new PrismaClient();

type TableKey =
  | "Product"
  | "Order"
  | "OrderItem"
  | "Review"
  | "GalleryImage"
  | "User"
  | "Article"
  | "MediaItem"
  | "ContactMessage"
  | "SiteSetting"
  | "PromotionBanner"
  | "ActivityLog";

const TABLE_REGISTRY: Record<
  TableKey,
  {
    label: string;
    count: () => Promise<number>;
    findMany: (skip: number, take: number) => Promise<unknown[]>;
  }
> = {
  Product: {
    label: "Productos",
    count: () => prisma.product.count(),
    findMany: (skip, take) =>
      prisma.product.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  Order: {
    label: "Pedidos",
    count: () => prisma.order.count(),
    findMany: (skip, take) =>
      prisma.order.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  OrderItem: {
    label: "Ítems de Pedido",
    count: () => prisma.orderItem.count(),
    findMany: (skip, take) =>
      prisma.orderItem.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  ContactMessage: {
    label: "Mensajes de Contacto",
    count: () => prisma.contactMessage.count(),
    findMany: (skip, take) =>
      prisma.contactMessage.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  Article: {
    label: "Artículos",
    count: () => prisma.article.count(),
    findMany: (skip, take) =>
      prisma.article.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  MediaItem: {
    label: "Biblioteca Multimedia",
    count: () => prisma.mediaItem.count(),
    findMany: (skip, take) =>
      prisma.mediaItem.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  PromotionBanner: {
    label: "Promociones / Slider",
    count: () => prisma.promotionBanner.count(),
    findMany: (skip, take) =>
      prisma.promotionBanner.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  SiteSetting: {
    label: "Configuración del Sitio",
    count: () => prisma.siteSetting.count(),
    findMany: (skip, take) =>
      prisma.siteSetting.findMany({ skip, take, orderBy: { key: "asc" } }),
  },
  User: {
    label: "Usuarios",
    count: () => prisma.user.count(),
    findMany: (skip, take) =>
      prisma.user.findMany({
        skip,
        take,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: { id: "desc" },
      }),
  },
  GalleryImage: {
    label: "Galería de Imágenes",
    count: () => prisma.galleryImage.count(),
    findMany: (skip, take) =>
      prisma.galleryImage.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  Review: {
    label: "Reseñas",
    count: () => prisma.review.count(),
    findMany: (skip, take) =>
      prisma.review.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
  ActivityLog: {
    label: "Registro de Actividad",
    count: () => prisma.activityLog.count(),
    findMany: (skip, take) =>
      prisma.activityLog.findMany({ skip, take, orderBy: { id: "desc" } }),
  },
};

export async function adminDbRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/admin/db/tables",
    { preHandler: [authenticate, requireRole("admin")] },
    async (_request, reply) => {
      try {
        const entries = await Promise.all(
          (Object.keys(TABLE_REGISTRY) as TableKey[]).map(async (name) => ({
            name,
            label: TABLE_REGISTRY[name].label,
            rowCount: await TABLE_REGISTRY[name].count(),
          }))
        );
        return reply.send({ engine: "SQLite (Prisma)", tables: entries });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al inspeccionar tablas SQLite." });
      }
    }
  );

  fastify.get(
    "/admin/db/tables/:tableName",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const { tableName } = request.params as { tableName: string };
      const { page = "1", limit = "20" } = request.query as {
        page?: string;
        limit?: string;
      };

      const delegate = TABLE_REGISTRY[tableName as TableKey];
      if (!delegate) {
        return reply.status(404).send({ error: "Tabla no encontrada." });
      }

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const take = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
      const skip = (pageNum - 1) * take;

      try {
        const [total, rows] = await Promise.all([
          delegate.count(),
          delegate.findMany(skip, take),
        ]);
        return reply.send({
          table: tableName,
          label: delegate.label,
          total,
          page: pageNum,
          limit: take,
          rows,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al leer registros de la tabla." });
      }
    }
  );
}
