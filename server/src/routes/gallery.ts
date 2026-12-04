/**
 * Gallery API Routes
 * 
 * GET /api/gallery             — List all gallery images (optional ?category= filter)
 * GET /api/gallery/:category   — Get images filtered by category
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function galleryRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/gallery
   * Returns all gallery images, optionally filtered by category.
   * Query params: ?category=cakes|cupcakes|tarts|dessert-tables|cold-sandwiches
   */
  fastify.get("/gallery", async (request, reply) => {
    const { category } = request.query as { category?: string };

    try {
      const images = await prisma.galleryImage.findMany({
        where: category ? { category } : undefined,
        orderBy: { createdAt: "desc" },
      });
      return reply.send(images);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch gallery images" });
    }
  });

  /**
   * GET /api/gallery/:category
   * Returns gallery images filtered by a specific category.
   */
  fastify.get("/gallery/:category", async (request, reply) => {
    const { category } = request.params as { category: string };

    try {
      const images = await prisma.galleryImage.findMany({
        where: { category },
        orderBy: { createdAt: "desc" },
      });
      return reply.send(images);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch gallery images" });
    }
  });
}
