/**
 * Sales Analytics API Routes
 *
 * GET /api/analytics/sales — Aggregated sales metrics, category breakdown,
 * status breakdown, and time-series progress filtered by date/day/month/year.
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth";

const prisma = new PrismaClient();

export async function analyticsRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/analytics/sales",
    {
      preHandler: [
        authenticate,
        requireRole("admin", "editor", "order_manager"),
      ],
    },
    async (request, reply) => {
      const { granularity = "month", date, month, year } = request.query as {
        granularity?: "date" | "day" | "month" | "year";
        date?: string; // YYYY-MM-DD
        month?: string; // YYYY-MM or 1-12
        year?: string; // YYYY
      };

      try {
        const now = new Date();
        let startDate: Date;
        let endDate: Date;

        if (granularity === "date" || granularity === "day") {
          const target = date ? new Date(`${date}T00:00:00`) : now;
          startDate = new Date(
            target.getFullYear(),
            target.getMonth(),
            target.getDate(),
            0,
            0,
            0,
            0
          );
          endDate = new Date(
            target.getFullYear(),
            target.getMonth(),
            target.getDate(),
            23,
            59,
            59,
            999
          );
        } else if (granularity === "year") {
          const y = year ? parseInt(year, 10) : now.getFullYear();
          startDate = new Date(y, 0, 1, 0, 0, 0, 0);
          endDate = new Date(y, 11, 31, 23, 59, 59, 999);
        } else {
          // month
          let y = year ? parseInt(year, 10) : now.getFullYear();
          let m = now.getMonth();
          if (month) {
            if (month.includes("-")) {
              const [yr, mo] = month.split("-").map(Number);
              y = yr;
              m = mo - 1;
            } else {
              m = parseInt(month, 10) - 1;
            }
          }
          startDate = new Date(y, m, 1, 0, 0, 0, 0);
          endDate = new Date(y, m + 1, 0, 23, 59, 59, 999);
        }

        const orders = await prisma.order.findMany({
          where: {
            createdAt: { gte: startDate, lte: endDate },
          },
          include: {
            items: {
              include: {
                product: { select: { name: true, category: true } },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        });

        const activeOrders = orders.filter((o) => o.status !== "cancelled");
        const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
        const totalOrders = orders.length;
        const averageTicket =
          activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;

        // Category breakdown
        const categoryMap = new Map<string, number>();
        const productSalesMap = new Map<
          string,
          { name: string; quantity: number; revenue: number }
        >();

        for (const order of activeOrders) {
          for (const item of order.items) {
            const cat = item.product?.category || "otros";
            const lineTotal = item.price * item.quantity;
            categoryMap.set(cat, (categoryMap.get(cat) || 0) + lineTotal);

            const pName = item.product?.name || `Producto #${item.productId}`;
            const prev = productSalesMap.get(pName) || {
              name: pName,
              quantity: 0,
              revenue: 0,
            };
            prev.quantity += item.quantity;
            prev.revenue += lineTotal;
            productSalesMap.set(pName, prev);
          }
        }

        const byCategory = Array.from(categoryMap.entries()).map(
          ([category, revenue]) => ({
            category,
            revenue: Number(revenue.toFixed(2)),
          })
        );

        // Status breakdown
        const statusMap = new Map<string, number>();
        for (const order of orders) {
          statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
        }
        const byStatus = Array.from(statusMap.entries()).map(
          ([status, count]) => ({ status, count })
        );

        // Top products
        const topProducts = Array.from(productSalesMap.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 6);

        // Time buckets for progress bars
        const bucketMap = new Map<string, number>();
        for (const order of activeOrders) {
          const d = new Date(order.createdAt);
          let label = "";
          if (granularity === "year") {
            label = d.toLocaleString("es-AR", { month: "short" });
          } else if (granularity === "month") {
            label = `Día ${d.getDate()}`;
          } else {
            label = `${String(d.getHours()).padStart(2, "0")}:00`;
          }
          bucketMap.set(label, (bucketMap.get(label) || 0) + order.total);
        }

        const timeline = Array.from(bucketMap.entries()).map(
          ([label, revenue]) => ({
            label,
            revenue: Number(revenue.toFixed(2)),
          })
        );

        return reply.send({
          range: { startDate, endDate, granularity },
          summary: {
            totalRevenue: Number(totalRevenue.toFixed(2)),
            totalOrders,
            averageTicket: Number(averageTicket.toFixed(2)),
          },
          byCategory,
          byStatus,
          topProducts,
          timeline,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al calcular analíticas de ventas." });
      }
    }
  );
}
