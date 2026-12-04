/**
 * Reviews API Routes
 * 
 * GET  /api/reviews   — List all reviews (sorted by newest first)
 * POST /api/reviews   — Submit a new review { name, rating, comment }
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function reviewsRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/reviews
   * Returns all reviews sorted by creation date (newest first).
   */
  fastify.get("/reviews", async (request, reply) => {
    try {
      const reviews = await prisma.review.findMany({
        orderBy: { createdAt: "desc" },
      });
      return reply.send(reviews);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch reviews" });
    }
  });

  /**
   * POST /api/reviews
   * Creates a new review.
   * Body: { name: string, rating: number (1-5), comment: string }
   */
  fastify.post("/reviews", async (request, reply) => {
    const { name, rating, comment } = request.body as {
      name: string;
      rating: number;
      comment: string;
    };

    // Validate required fields
    if (!name || !rating || !comment) {
      return reply.status(400).send({ error: "Name, rating, and comment are required" });
    }

    // Validate rating range (1-5 stars)
    if (rating < 1 || rating > 5) {
      return reply.status(400).send({ error: "Rating must be between 1 and 5" });
    }

    try {
      const review = await prisma.review.create({
        data: { name, rating, comment },
      });
      return reply.status(201).send(review);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to create review" });
    }
  });
}
