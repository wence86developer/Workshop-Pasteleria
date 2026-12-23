/**
 * Products API Routes
 *
 * GET /api/products          — List all products (optional ?category= filter)
 * GET /api/products/:id      — Get a single product by ID
 * POST /api/products         — Create a product (supports up to 2 images: `image` & `image2`)
 * PUT /api/products/:id      — Update a product
 * DELETE /api/products/:id   — Delete or soft-deactivate a product
 *
 * Image Storage Note:
 * - Uploaded product images are stored on disk in `server/uploads/` via
 *   `POST /api/media/upload` and served statically at `/uploads/<filename>`.
 * - Static fallback images are stored in `client/public/img/`.
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();

export async function productsRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/products
   * Returns all products, optionally filtered by category.
   * Public callers only see active products unless ?includeInactive=true is passed.
   */
  fastify.get("/products", async (request, reply) => {
    const { category, includeInactive } = request.query as {
      category?: string;
      includeInactive?: string;
    };

    try {
      const where: Record<string, unknown> = {};
      if (category && category !== "all") where.category = category;
      if (includeInactive !== "true") where.isActive = true;

      const products = await prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
      });

      const parsed = products.map((p) => ({
        ...p,
        ingredients: JSON.parse(p.ingredients || "[]"),
      }));

      return reply.send(parsed);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch products" });
    }
  });

  /**
   * GET /api/products/:id
   * Returns a single product by its ID.
   */
  fastify.get("/products/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const product = await prisma.product.findUnique({
        where: { id: parseInt(id) },
      });

      if (!product) {
        return reply.status(404).send({ error: "Product not found" });
      }

      return reply.send({
        ...product,
        ingredients: JSON.parse(product.ingredients || "[]"),
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch product" });
    }
  });

  /**
   * POST /api/products (Admin / Editor)
   */
  fastify.post(
    "/products",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const body = request.body as {
        name: string;
        description: string;
        ingredients?: string[];
        price: number;
        image: string;
        image2?: string;
        category: string;
        stock?: number;
        isActive?: boolean;
      };

      if (!body.name || !body.description || body.price === undefined || !body.category) {
        return reply
          .status(400)
          .send({ error: "Nombre, descripción, precio y categoría son obligatorios." });
      }

      try {
        const created = await prisma.product.create({
          data: {
            name: body.name.trim(),
            description: body.description.trim(),
            ingredients: JSON.stringify(body.ingredients || []),
            price: Number(body.price),
            image: body.image || "/img/torta0.png",
            image2: body.image2 ? body.image2.trim() : "",
            category: body.category,
            stock: body.stock !== undefined ? Number(body.stock) : 10,
            isActive: body.isActive ?? true,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "product",
          entityId: created.id,
          details: `Producto agregado: "${created.name}" ($${created.price})`,
        });

        return reply.status(201).send({
          ...created,
          ingredients: JSON.parse(created.ingredients || "[]"),
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al crear producto." });
      }
    }
  );

  /**
   * PUT /api/products/:id (Admin / Editor)
   */
  fastify.put(
    "/products/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as Partial<{
        name: string;
        description: string;
        ingredients: string[];
        price: number;
        image: string;
        image2: string;
        category: string;
        stock: number;
        isActive: boolean;
      }>;

      try {
        const updated = await prisma.product.update({
          where: { id: parseInt(id, 10) },
          data: {
            ...(body.name !== undefined ? { name: body.name.trim() } : {}),
            ...(body.description !== undefined
              ? { description: body.description.trim() }
              : {}),
            ...(body.ingredients !== undefined
              ? { ingredients: JSON.stringify(body.ingredients) }
              : {}),
            ...(body.price !== undefined ? { price: Number(body.price) } : {}),
            ...(body.image !== undefined ? { image: body.image } : {}),
            ...(body.image2 !== undefined ? { image2: body.image2.trim() } : {}),
            ...(body.category !== undefined ? { category: body.category } : {}),
            ...(body.stock !== undefined ? { stock: Number(body.stock) } : {}),
            ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "product",
          entityId: updated.id,
          details: `Producto actualizado: "${updated.name}" (Stock: ${updated.stock})`,
        });

        return reply.send({
          ...updated,
          ingredients: JSON.parse(updated.ingredients || "[]"),
        });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar producto." });
      }
    }
  );

  /**
   * DELETE /api/products/:id (Admin / Editor)
   */
  fastify.delete(
    "/products/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { force } = request.query as { force?: string };
      const productId = parseInt(id, 10);

      try {
        const existing = await prisma.product.findUnique({
          where: { id: productId },
        });
        if (!existing) {
          return reply.status(404).send({ error: "Producto no encontrado." });
        }

        const orderItemCount = await prisma.orderItem.count({
          where: { productId },
        });

        // First delete on an active product with historical orders: soft-deactivate it.
        // If already hidden (isActive === false) or force=true, delete permanently.
        if (orderItemCount > 0 && existing.isActive && force !== "true") {
          await prisma.product.update({
            where: { id: productId },
            data: { isActive: false },
          });
          await logActivity({
            userId: request.user!.id,
            userName: request.user!.name,
            action: "update",
            entity: "product",
            entityId: productId,
            details: `Producto #${productId} desactivado (tiene pedidos asociados)`,
          });
          return reply.send({
            message:
              "El producto tiene pedidos históricos y fue ocultado de la tienda. Presioná eliminar nuevamente para borrarlo definitivamente.",
            softDeleted: true,
          });
        }

        const deleted = await prisma.$transaction(async (tx) => {
          if (orderItemCount > 0) {
            await tx.orderItem.deleteMany({ where: { productId } });
          }
          return tx.product.delete({ where: { id: productId } });
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "delete",
          entity: "product",
          entityId: productId,
          details: `Producto eliminado: "${deleted.name}"`,
        });

        return reply.send({ message: "Producto eliminado." });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al eliminar producto." });
      }
    }
  );
}
