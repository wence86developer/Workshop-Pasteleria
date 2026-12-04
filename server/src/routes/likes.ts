/**
 * Likes API Routes
 * 
 * POST /api/likes/:imageId   — Toggle like on a gallery image (increment/decrement)
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function likesRoutes(fastify: FastifyInstance) {
  /**
   * POST /api/likes/:imageId
   * Toggles a like on a gallery image.
   * Body: { action: "like" | "unlike" }
   * 
   * Note: User identity is tracked client-side via localStorage.
   * The backend simply increments/decrements the counter.
   */
  fastify.post("/likes/:imageId", async (request, reply) => {
    const { imageId } = request.params as { imageId: string };
    const { action } = request.body as { action: "like" | "unlike" };

    try {
      const image = await prisma.galleryImage.findUnique({
        where: { id: parseInt(imageId) },
      });

      if (!image) {
        return reply.status(404).send({ error: "Image not found" });
      }

      // Increment or decrement likes (never go below 0)
      const newLikes = action === "like"
        ? image.likes + 1
        : Math.max(0, image.likes - 1);

      const updated = await prisma.galleryImage.update({
        where: { id: parseInt(imageId) },
        data: { likes: newLikes },
      });

      return reply.send({ id: updated.id, likes: updated.likes });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to update like" });
    }
  });
}
