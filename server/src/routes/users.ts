/**
 * Users & Roles Management API Routes (Admin Only)
 *
 * GET    /api/users      — List all users (without passwordHash)
 * POST   /api/users      — Create new user (hashes password with bcryptjs)
 * PUT    /api/users/:id  — Update user (role, name, email, active status;
 *                          only re-hashes and updates password if a non-empty string is provided)
 * DELETE /api/users/:id  — Delete user (prevents self-deletion)
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { authenticate, requireRole, UserRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();
const VALID_ROLES: UserRole[] = ["admin", "editor", "author", "order_manager"];

export async function usersRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/users",
    { preHandler: [authenticate, requireRole("admin")] },
    async (_request, reply) => {
      try {
        const users = await prisma.user.findMany({
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        });
        return reply.send(users);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al listar usuarios." });
      }
    }
  );

  fastify.post(
    "/users",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const { name, email, password, role, isActive } = request.body as {
        name?: string;
        email?: string;
        password?: string;
        role?: UserRole;
        isActive?: boolean;
      };

      if (!name || !email || !password) {
        return reply
          .status(400)
          .send({ error: "Nombre, email y contraseña requeridos." });
      }

      if (role && !VALID_ROLES.includes(role)) {
        return reply.status(400).send({ error: "Rol inválido." });
      }

      try {
        const passwordHash = await bcrypt.hash(password, 10);
        const created = await prisma.user.create({
          data: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash,
            role: role || "order_manager",
            isActive: isActive ?? true,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "create",
          entity: "user",
          entityId: created.id,
          details: `Usuario creado: ${created.email} (${created.role})`,
        });

        return reply.status(201).send(created);
      } catch (error: unknown) {
        const err = error as { code?: string };
        if (err.code === "P2002") {
          return reply
            .status(409)
            .send({ error: "Ya existe un usuario con ese email." });
        }
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al crear usuario." });
      }
    }
  );

  fastify.put(
    "/users/:id",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { name, email, password, role, isActive } = request.body as {
        name?: string;
        email?: string;
        password?: string;
        role?: UserRole;
        isActive?: boolean;
      };

      if (role && !VALID_ROLES.includes(role)) {
        return reply.status(400).send({ error: "Rol inválido." });
      }

      try {
        const data: Record<string, unknown> = {};
        if (name !== undefined) data.name = name.trim();
        if (email !== undefined) data.email = email.trim().toLowerCase();
        if (role !== undefined) data.role = role;
        if (isActive !== undefined) data.isActive = isActive;
        if (password && password.trim().length > 0) {
          data.passwordHash = await bcrypt.hash(password, 10);
        }

        const updated = await prisma.user.update({
          where: { id: parseInt(id, 10) },
          data,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "user",
          entityId: updated.id,
          details: `Usuario actualizado: ${updated.email} (${updated.role})`,
        });

        return reply.send(updated);
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar usuario." });
      }
    }
  );

  fastify.delete(
    "/users/:id",
    { preHandler: [authenticate, requireRole("admin")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const targetId = parseInt(id, 10);

      if (targetId === request.user!.id) {
        return reply
          .status(400)
          .send({ error: "No podés eliminar tu propia cuenta activa." });
      }

      try {
        const deleted = await prisma.user.delete({ where: { id: targetId } });
        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "delete",
          entity: "user",
          entityId: targetId,
          details: `Usuario eliminado: ${deleted.email}`,
        });
        return reply.send({ message: "Usuario eliminado." });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({ error: "Error al eliminar usuario." });
      }
    }
  );
}
