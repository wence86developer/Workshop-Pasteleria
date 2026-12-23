/**
 * Gallery API Routes
 *
 * GET    /api/gallery             — List all gallery items (optional ?category= filter)
 * GET    /api/gallery/:category   — Get gallery items filtered by category
 * POST   /api/gallery/upload      — Admin-only multipart upload (photos & videos)
 * POST   /api/gallery             — Admin-only create gallery item from URL
 * PUT    /api/gallery/:id         — Admin-only update gallery item
 * DELETE /api/gallery/:id         — Admin-only delete gallery item
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";
import { authenticate, requireRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();
const UPLOADS_DIR = path.join(__dirname, "../../uploads");

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const ALLOWED_VIDEO_MIME = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
]);

const VALID_CATEGORIES = new Set([
  "cakes",
  "cakes-decorados",
  "wedding",
  "cupcakes",
  "tarts",
  "muffins",
  "desserts",
  "dessert-tables",
  "cold-sandwiches",
]);

export async function galleryRoutes(fastify: FastifyInstance) {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  /**
   * GET /api/gallery
   * Returns all gallery items, optionally filtered by category.
   */
  fastify.get("/gallery", async (request, reply) => {
    const { category } = request.query as { category?: string };

    try {
      const images = await prisma.galleryImage.findMany({
        where: category && category !== "all" ? { category } : undefined,
        orderBy: { createdAt: "desc" },
      });
      return reply.send(images);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch gallery items" });
    }
  });

  /**
   * GET /api/gallery/:category
   * Returns gallery items filtered by a specific category.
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
      return reply.status(500).send({ error: "Failed to fetch gallery items" });
    }
  });

  /**
   * POST /api/gallery/upload (Admin only)
   * Uploads one or more photo/video files and creates GalleryImage entries.
   */
  fastify.post(
    "/gallery/upload",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      try {
        const parts = request.parts();
        let category = "cakes";
        let alt = "";
        const savedFiles: {
          url: string;
          originalName: string;
          mediaType: "image" | "video";
        }[] = [];

        for await (const part of parts) {
          if (part.type === "field") {
            if (part.fieldname === "category" && typeof part.value === "string") {
              category = part.value.trim() || "cakes";
            } else if (part.fieldname === "alt" && typeof part.value === "string") {
              alt = part.value.trim();
            }
            continue;
          }

          if (part.type === "file") {
            const mime = (part.mimetype || "").toLowerCase();
            const isImage = ALLOWED_IMAGE_MIME.has(mime);
            const isVideo = ALLOWED_VIDEO_MIME.has(mime);

            if (!isImage && !isVideo) {
              // Drain stream before returning error
              part.file.resume();
              return reply.status(400).send({
                error:
                  "Formato no soportado. Subí imágenes (JPG, PNG, WebP, GIF) o videos (MP4, WebM, MOV).",
              });
            }

            const ext =
              path.extname(part.filename || "").toLowerCase() ||
              (isVideo ? ".mp4" : ".jpg");
            const safeBase = path
              .basename(part.filename || (isVideo ? "video" : "image"), ext)
              .replace(/[^a-zA-Z0-9_-]/g, "_");
            const uniqueName = `gallery-${Date.now()}-${safeBase}${ext}`;
            const destPath = path.join(UPLOADS_DIR, uniqueName);

            await pipeline(part.file, fs.createWriteStream(destPath));

            savedFiles.push({
              url: `/uploads/${uniqueName}`,
              originalName: part.filename || uniqueName,
              mediaType: isVideo ? "video" : "image",
            });
          }
        }

        if (savedFiles.length === 0) {
          return reply
            .status(400)
            .send({ error: "No se recibieron archivos para subir." });
        }

        if (!VALID_CATEGORIES.has(category)) {
          category = "cakes";
        }

        const createdItems = [];
        for (const f of savedFiles) {
          const item = await prisma.galleryImage.create({
            data: {
              src: f.url,
              alt: alt || f.originalName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
              category,
              mediaType: f.mediaType,
              likes: 0,
            },
          });
          createdItems.push(item);
        }

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "gallery",
          details: `${createdItems.length} elemento(s) subido(s) a la galería (${category})`,
        });

        return reply.status(201).send(createdItems);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al subir archivos a la galería." });
      }
    }
  );

  /**
   * POST /api/gallery (Admin only)
   * Creates a gallery item from an existing URL/path.
   */
  fastify.post(
    "/gallery",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const body = request.body as {
        src?: string;
        alt?: string;
        category?: string;
        mediaType?: "image" | "video";
      };

      if (!body.src?.trim() || !body.category?.trim()) {
        return reply
          .status(400)
          .send({ error: "La URL del archivo y la categoría son obligatorias." });
      }

      const category = VALID_CATEGORIES.has(body.category)
        ? body.category
        : "cakes";
      const mediaType = body.mediaType === "video" ? "video" : "image";

      try {
        const item = await prisma.galleryImage.create({
          data: {
            src: body.src.trim(),
            alt: body.alt?.trim() || "Creación de Analia Pasteleria",
            category,
            mediaType,
            likes: 0,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "gallery",
          entityId: item.id,
          details: `Elemento agregado a galería (${category}): ${item.alt}`,
        });

        return reply.status(201).send(item);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al crear elemento de galería." });
      }
    }
  );

  /**
   * PUT /api/gallery/:id (Admin only)
   * Updates alt text, category, src, or mediaType of a gallery item.
   */
  fastify.put(
    "/gallery/:id",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as {
        alt?: string;
        category?: string;
        src?: string;
        mediaType?: "image" | "video";
      };

      const parsedId = parseInt(id, 10);
      if (Number.isNaN(parsedId)) {
        return reply.status(400).send({ error: "ID inválido." });
      }

      try {
        const data: Record<string, string> = {};
        if (body.alt !== undefined) data.alt = body.alt.trim();
        if (body.category !== undefined && VALID_CATEGORIES.has(body.category)) {
          data.category = body.category;
        }
        if (body.src !== undefined && body.src.trim()) {
          data.src = body.src.trim();
        }
        if (body.mediaType === "image" || body.mediaType === "video") {
          data.mediaType = body.mediaType;
        }

        const updated = await prisma.galleryImage.update({
          where: { id: parsedId },
          data,
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "gallery",
          entityId: updated.id,
          details: `Galería actualizada (#${updated.id}): ${updated.alt}`,
        });

        return reply.send(updated);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar elemento de galería." });
      }
    }
  );

  /**
   * DELETE /api/gallery/:id (Admin only)
   * Removes a gallery item and deletes its local uploaded file if unreferenced.
   */
  fastify.delete(
    "/gallery/:id",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsedId = parseInt(id, 10);
      if (Number.isNaN(parsedId)) {
        return reply.status(400).send({ error: "ID inválido." });
      }

      try {
        const item = await prisma.galleryImage.findUnique({
          where: { id: parsedId },
        });
        if (!item) {
          return reply
            .status(404)
            .send({ error: "Elemento de galería no encontrado." });
        }

        await prisma.galleryImage.delete({ where: { id: parsedId } });

        if (item.src.startsWith("/uploads/")) {
          const filename = path.basename(item.src);
          const otherRefs = await prisma.galleryImage.count({
            where: { src: item.src },
          });
          if (otherRefs === 0) {
            const filePath = path.join(UPLOADS_DIR, filename);
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          }
        }

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "delete",
          entity: "gallery",
          entityId: item.id,
          details: `Elemento de galería eliminado: ${item.alt}`,
        });

        return reply.send({ message: "Elemento eliminado de la galería." });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al eliminar elemento de galería." });
      }
    }
  );
}
