/**
 * Fastify Server Entry Point
 * 
 * Main server file for Analia Pasteleria backend.
 * Registers CORS, static file serving, and all API routes.
 * Runs on port 4000.
 */

import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import multipart from "@fastify/multipart";
import fs from "fs";
import path from "path";
import { productsRoutes } from "./routes/products";
import { reviewsRoutes } from "./routes/reviews";
import { galleryRoutes } from "./routes/gallery";
import { likesRoutes } from "./routes/likes";
import { ordersRoutes } from "./routes/orders";
import { authRoutes } from "./routes/auth";
import { dashboardRoutes } from "./routes/dashboard";
import { analyticsRoutes } from "./routes/analytics";
import { articlesRoutes } from "./routes/articles";
import { mediaRoutes } from "./routes/media";
import { contactsRoutes } from "./routes/contacts";
import { settingsRoutes } from "./routes/settings";
import { usersRoutes } from "./routes/users";
import { adminDbRoutes } from "./routes/adminDb";

// Create Fastify instance with logging enabled
const fastify = Fastify({ logger: true });

/**
 * Register plugins and routes
 */
async function buildServer() {
  // CORS — allow frontend origin (React dev server on port 3000)
  await fastify.register(cors, {
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  // Multipart file upload support (up to 50 MB per file for photos & videos)
  await fastify.register(multipart, {
    limits: { fileSize: 50 * 1024 * 1024 },
  });

  const uploadsDir = path.join(__dirname, "../uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Static file serving for uploaded images
  await fastify.register(fastifyStatic, {
    root: uploadsDir,
    prefix: "/uploads/",
  });

  // Register API routes — all prefixed with /api
  await fastify.register(authRoutes, { prefix: "/api" });
  await fastify.register(dashboardRoutes, { prefix: "/api" });
  await fastify.register(analyticsRoutes, { prefix: "/api" });
  await fastify.register(productsRoutes, { prefix: "/api" });
  await fastify.register(reviewsRoutes, { prefix: "/api" });
  await fastify.register(galleryRoutes, { prefix: "/api" });
  await fastify.register(likesRoutes, { prefix: "/api" });
  await fastify.register(ordersRoutes, { prefix: "/api" });
  await fastify.register(articlesRoutes, { prefix: "/api" });
  await fastify.register(mediaRoutes, { prefix: "/api" });
  await fastify.register(contactsRoutes, { prefix: "/api" });
  await fastify.register(settingsRoutes, { prefix: "/api" });
  await fastify.register(usersRoutes, { prefix: "/api" });
  await fastify.register(adminDbRoutes, { prefix: "/api" });

  // Health check endpoint
  fastify.get("/api/health", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });

  return fastify;
}

/**
 * Start the server on port 4000
 */
buildServer()
  .then((server) => {
    server.listen({ port: 4000, host: "0.0.0.0" }, (err, address) => {
      if (err) {
        server.log.error(err);
        process.exit(1);
      }
      console.log(`🎂 Analia Pasteleria API running at ${address}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
