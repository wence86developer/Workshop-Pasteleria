/**
 * Dashboard API Routes
 *
 * GET /api/dashboard/summary — KPIs and recent ActivityLog entries
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate } from "../middleware/auth";

const prisma = new PrismaClient();

export async function dashboardRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/dashboard/summary",
    { preHandler: [authenticate] },
    async (_request, reply) => {
      try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [
          totalProducts,
          lowStockProducts,
          pendingOrders,
          totalOrders,
          unreadMessages,
          publishedArticles,
          draftArticles,
          monthOrders,
          recentActivity,
        ] = await Promise.all([
          prisma.product.count(),
          prisma.product.count({ where: { stock: { lte: 3 } } }),
          prisma.order.count({ where: { status: "pending" } }),
          prisma.order.count(),
          prisma.contactMessage.count({ where: { status: "unread" } }),
          prisma.article.count({ where: { status: "published" } }),
          prisma.article.count({ where: { status: "draft" } }),
          prisma.order.findMany({
            where: {
              createdAt: { gte: startOfMonth },
              status: { not: "cancelled" },
            },
            select: { total: true },
          }),
          prisma.activityLog.findMany({
            orderBy: { createdAt: "desc" },
            take: 15,
          }),
        ]);

        const monthlyRevenue = monthOrders.reduce((sum, o) => sum + o.total, 0);

        return reply.send({
          metrics: {
            totalProducts,
            lowStockProducts,
            pendingOrders,
            totalOrders,
            unreadMessages,
            publishedArticles,
            draftArticles,
            monthlyRevenue,
          },
          recentActivity,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al cargar el resumen del dashboard." });
      }
    }
  );
}
