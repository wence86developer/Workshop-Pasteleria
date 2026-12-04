/**
 * Auth API Routes
 *
 * POST /api/auth/login — Authenticate user and return JWT + profile
 * GET  /api/auth/me    — Return current authenticated user
 *
 * Note: User accounts and passwords are created/edited in `routes/users.ts`
 * (`POST /api/users`, `PUT /api/users/:id`) using `bcryptjs` password hashing.
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authenticate, JWT_SECRET, UserRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";

const prisma = new PrismaClient();

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post("/auth/login", async (request, reply) => {
    const { email, password } = request.body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return reply
        .status(400)
        .send({ error: "Email y contraseña requeridos." });
    }

    try {
      const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
      });

      if (!user || !user.isActive) {
        return reply
          .status(401)
          .send({ error: "Credenciales inválidas o cuenta inactiva." });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return reply.status(401).send({ error: "Credenciales inválidas." });
      }

      const payload = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });

      await logActivity({
        userId: user.id,
        userName: user.name,
        action: "login",
        entity: "user",
        entityId: user.id,
        details: `Inicio de sesión (${user.role})`,
      });

      return reply.send({ token, user: payload });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: "Error al iniciar sesión." });
    }
  });

  fastify.get(
    "/auth/me",
    { preHandler: [authenticate] },
    async (request, reply) => {
      return reply.send({ user: request.user });
    }
  );
}
