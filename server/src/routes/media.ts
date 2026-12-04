/**
 * Media Library API Routes
 *
 * GET    /api/media         — List uploaded media items
 * POST   /api/media/upload  — Multipart file upload (drag-and-drop)
 * PATCH  /api/media/:id     — Update alt text
 * DELETE /api/media/:id     — Delete media item and local file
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

export async function mediaRoutes(fastify: FastifyInstance) {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }

  fastify.get(
    "/media",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (_request, reply) => {
      try {
        const items = await prisma.mediaItem.findMany({
          orderBy: { createdAt: "desc" },
        });
        return reply.send(items);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al obtener biblioteca multimedia." });
      }
    }
  );

  fastify.post(
    "/media/upload",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (request, reply) => {
      try {
        const parts = request.parts();
        const uploadedItems = [];

        for await (const part of parts) {
          if (part.type !== "file") continue;

          const ext = path.extname(part.filename || "").toLowerCase() || ".jpg";
          const safeBase = path
            .basename(part.filename || "image", ext)
            .replace(/[^a-zA-Z0-9_-]/g, "_");
          const uniqueName = `${Date.now()}-${safeBase}${ext}`;
          const destPath = path.join(UPLOADS_DIR, uniqueName);

          await pipeline(part.file, fs.createWriteStream(destPath));
          const stats = fs.statSync(destPath);

          const item = await prisma.mediaItem.create({
            data: {
              filename: uniqueName,
              originalName: part.filename || uniqueName,
              url: `/uploads/${uniqueName}`,
              mimeType: part.mimetype || "image/jpeg",
              size: stats.size,
              alt: safeBase.replace(/_/g, " "),
            },
          });
          uploadedItems.push(item);
        }

        if (uploadedItems.length === 0) {
          return reply
            .status(400)
            .send({ error: "No se recibieron archivos para subir." });
        }

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "media",
          details: `${uploadedItems.length} archivo(s) subido(s) a la biblioteca`,
        });

        return reply.status(201).send(uploadedItems);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al subir archivos." });
      }
    }
  );

  fastify.patch(
    "/media/:id",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { alt } = request.body as { alt?: string };
      try {
        const updated = await prisma.mediaItem.update({
          where: { id: parseInt(id, 10) },
          data: { alt: alt ?? "" },
        });
        return reply.send(updated);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al actualizar media." });
      }
    }
  );

  fastify.delete(
    "/media/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const item = await prisma.mediaItem.findUnique({
          where: { id: parseInt(id, 10) },
        });
        if (!item) {
          return reply.status(404).send({ error: "Archivo no encontrado." });
        }

        const filePath = path.join(UPLOADS_DIR, item.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }

        await prisma.mediaItem.delete({ where: { id: item.id } });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "delete",
          entity: "media",
          entityId: item.id,
          details: `Archivo eliminado: ${item.originalName}`,
        });

        return reply.send({ message: "Archivo eliminado." });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al eliminar archivo." });
      }
    }
  );
}
