/**
 * Articles CMS API Routes
 *
 * GET    /api/articles/public       — List published articles for storefront
 * GET    /api/articles/public/:slug — Get single published article by slug
 * GET    /api/articles              — List articles (filter by status, category, search)
 * GET    /api/articles/:id          — Get single article
 * POST   /api/articles              — Create article
 * PUT    /api/articles/:id          — Update article
 * DELETE /api/articles/:id          — Delete article
 * POST   /api/articles/bulk         — Bulk publish, draft, archive, or delete
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function parseTags(raw: string | null | undefined): string[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function articlesRoutes(fastify: FastifyInstance) {
  // Public storefront endpoint: list published articles
  fastify.get("/articles/public", async (request, reply) => {
    const { category, search, limit } = request.query as {
      category?: string;
      search?: string;
      limit?: string;
    };

    try {
      const where: Record<string, unknown> = { status: "published" };
      if (category && category !== "all") {
        where.category = category;
      }
      if (search && search.trim()) {
        const term = search.trim();
        where.OR = [
          { title: { contains: term } },
          { excerpt: { contains: term } },
          { tags: { contains: term } },
        ];
      }

      const parsedLimit = limit ? parseInt(limit, 10) : undefined;
      const take =
        parsedLimit && !Number.isNaN(parsedLimit) && parsedLimit > 0
          ? parsedLimit
          : undefined;

      const articles = await prisma.article.findMany({
        where,
        include: { author: { select: { id: true, name: true } } },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        ...(take ? { take } : {}),
      });

      return reply.send(
        articles.map((a) => ({
          ...a,
          tags: parseTags(a.tags),
        }))
      );
    } catch (error) {
      fastify.log.error(error);
      return reply
        .status(500)
        .send({ error: "Error al listar novedades publicadas." });
    }
  });

  // Public storefront endpoint: get single published article by slug
  fastify.get("/articles/public/:slug", async (request, reply) => {
    const { slug } = request.params as { slug: string };
    try {
      const article = await prisma.article.findFirst({
        where: { slug, status: "published" },
        include: { author: { select: { id: true, name: true } } },
      });

      if (!article) {
        return reply.status(404).send({ error: "Artículo no encontrado." });
      }

      return reply.send({
        ...article,
        tags: parseTags(article.tags),
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Error al obtener artículo." });
    }
  });

  fastify.get(
    "/articles",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (request, reply) => {
      const { status, category, search } = request.query as {
        status?: string;
        category?: string;
        search?: string;
      };

      try {
        const where: Record<string, unknown> = {};
        if (status && status !== "all") where.status = status;
        if (category && category !== "all") where.category = category;
        if (request.user?.role === "author") {
          where.authorId = request.user.id;
        }
        if (search) {
          where.OR = [
            { title: { contains: search } },
            { excerpt: { contains: search } },
          ];
        }

        const articles = await prisma.article.findMany({
          where,
          include: { author: { select: { id: true, name: true } } },
          orderBy: { updatedAt: "desc" },
        });

        return reply.send(
          articles.map((a) => ({
            ...a,
            tags: JSON.parse(a.tags || "[]"),
          }))
        );
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al listar artículos." });
      }
    }
  );

  fastify.get(
    "/articles/:id",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const article = await prisma.article.findUnique({
          where: { id: parseInt(id, 10) },
          include: { author: { select: { id: true, name: true } } },
        });
        if (!article) {
          return reply.status(404).send({ error: "Artículo no encontrado." });
        }
        if (
          request.user?.role === "author" &&
          article.authorId !== request.user.id
        ) {
          return reply.status(403).send({ error: "Acceso denegado." });
        }
        return reply.send({
          ...article,
          tags: JSON.parse(article.tags || "[]"),
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al obtener artículo." });
      }
    }
  );

  fastify.post(
    "/articles",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (request, reply) => {
      const body = request.body as {
        title: string;
        slug?: string;
        excerpt?: string;
        content: string;
        status?: string;
        category?: string;
        tags?: string[];
        featuredImage?: string;
        seoTitle?: string;
        seoDescription?: string;
        seoKeywords?: string;
      };

      if (!body.title || !body.content) {
        return reply
          .status(400)
          .send({ error: "El título y el contenido son obligatorios." });
      }

      try {
        const baseSlug = slugify(body.slug || body.title) || `articulo-${Date.now()}`;
        const existing = await prisma.article.findUnique({
          where: { slug: baseSlug },
        });
        const uniqueSlug = existing ? `${baseSlug}-${Date.now()}` : baseSlug;
        const status = body.status || "draft";

        const article = await prisma.article.create({
          data: {
            title: body.title,
            slug: uniqueSlug,
            excerpt: body.excerpt || "",
            content: body.content,
            status,
            category: body.category || "Novedades",
            tags: JSON.stringify(body.tags || []),
            featuredImage: body.featuredImage || "",
            seoTitle: body.seoTitle || body.title,
            seoDescription: body.seoDescription || body.excerpt || "",
            seoKeywords: body.seoKeywords || "",
            authorId: request.user!.id,
            publishedAt: status === "published" ? new Date() : null,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "article",
          entityId: article.id,
          details: `Artículo creado: "${article.title}" (${article.status})`,
        });

        return reply.status(201).send({
          ...article,
          tags: JSON.parse(article.tags || "[]"),
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al crear artículo." });
      }
    }
  );

  fastify.put(
    "/articles/:id",
    { preHandler: [authenticate, requireRole("admin", "editor", "author")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as {
        title?: string;
        slug?: string;
        excerpt?: string;
        content?: string;
        status?: string;
        category?: string;
        tags?: string[];
        featuredImage?: string;
        seoTitle?: string;
        seoDescription?: string;
        seoKeywords?: string;
      };

      try {
        const existing = await prisma.article.findUnique({
          where: { id: parseInt(id, 10) },
        });
        if (!existing) {
          return reply.status(404).send({ error: "Artículo no encontrado." });
        }
        if (
          request.user?.role === "author" &&
          existing.authorId !== request.user.id
        ) {
          return reply.status(403).send({ error: "Acceso denegado." });
        }

        const nextStatus = body.status ?? existing.status;
        const article = await prisma.article.update({
          where: { id: existing.id },
          data: {
            title: body.title ?? existing.title,
            slug: body.slug ? slugify(body.slug) : existing.slug,
            excerpt: body.excerpt ?? existing.excerpt,
            content: body.content ?? existing.content,
            status: nextStatus,
            category: body.category ?? existing.category,
            tags: body.tags ? JSON.stringify(body.tags) : existing.tags,
            featuredImage: body.featuredImage ?? existing.featuredImage,
            seoTitle: body.seoTitle ?? existing.seoTitle,
            seoDescription: body.seoDescription ?? existing.seoDescription,
            seoKeywords: body.seoKeywords ?? existing.seoKeywords,
            publishedAt:
              nextStatus === "published" && !existing.publishedAt
                ? new Date()
                : existing.publishedAt,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "article",
          entityId: article.id,
          details: `Artículo actualizado: "${article.title}" (${article.status})`,
        });

        return reply.send({
          ...article,
          tags: JSON.parse(article.tags || "[]"),
        });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar artículo." });
      }
    }
  );

  fastify.delete(
    "/articles/:id",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const deleted = await prisma.article.delete({
          where: { id: parseInt(id, 10) },
        });
        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "delete",
          entity: "article",
          entityId: id,
          details: `Artículo eliminado: "${deleted.title}"`,
        });
        return reply.send({ message: "Artículo eliminado." });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al eliminar artículo." });
      }
    }
  );

  fastify.post(
    "/articles/bulk",
    { preHandler: [authenticate, requireRole("admin", "editor")] },
    async (request, reply) => {
      const { ids, action } = request.body as {
        ids: number[];
        action: "publish" | "draft" | "archive" | "delete";
      };

      if (!ids?.length || !action) {
        return reply
          .status(400)
          .send({ error: "Seleccioná al menos un artículo y una acción." });
      }

      try {
        if (action === "delete") {
          await prisma.article.deleteMany({ where: { id: { in: ids } } });
        } else {
          const statusMap = {
            publish: "published",
            draft: "draft",
            archive: "archived",
          };
          await prisma.article.updateMany({
            where: { id: { in: ids } },
            data: {
              status: statusMap[action],
              ...(action === "publish" ? { publishedAt: new Date() } : {}),
            },
          });
        }

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: action === "delete" ? "delete" : "status_change",
          entity: "article",
          details: `Acción masiva "${action}" sobre ${ids.length} artículo(s)`,
        });

        return reply.send({ message: "Acción masiva aplicada.", count: ids.length });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error en la acción masiva." });
      }
    }
  );
}
