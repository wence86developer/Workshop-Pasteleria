/**
 * Auth API Routes
 *
 * POST /api/auth/login                — Authenticate user and return JWT + profile
 * GET  /api/auth/me                   — Return current authenticated user
 * POST /api/auth/forgot-password      — Generate & email a 6-digit recovery code
 * POST /api/auth/verify-recovery-code — Verify 6-digit code and issue JWT for /admin/settings
 * PUT  /api/auth/password             — Update the authenticated user's own password
 *
 * Note: User accounts and passwords can also be managed by admins in `routes/users.ts`
 * (`POST /api/users`, `PUT /api/users/:id`) using `bcryptjs` password hashing.
 */

import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { authenticate, JWT_SECRET, UserRole } from "../middleware/auth";
import { logActivity } from "../utils/activityLogger";
import { sendPasswordRecoveryEmail } from "../utils/email";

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

  /**
   * POST /api/auth/forgot-password
   * Generates a random 6-digit recovery code, stores its bcrypt hash with a 15-minute
   * expiration on the User record, and sends it via `sendPasswordRecoveryEmail`.
   */
  fastify.post("/auth/forgot-password", async (request, reply) => {
    const { email } = request.body as { email?: string };
    if (!email || !email.trim()) {
      return reply.status(400).send({ error: "Correo electrónico requerido." });
    }

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (user && user.isActive) {
        // Generate a cryptographically random 6-digit numeric code (100000-999999)
        const code = crypto.randomInt(100000, 1000000).toString();
        const hashedCode = await bcrypt.hash(code, 10);
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        await prisma.user.update({
          where: { id: user.id },
          data: {
            resetCode: hashedCode,
            resetCodeExpiresAt: expiresAt,
          },
        });

        await sendPasswordRecoveryEmail(user.email, user.name, code);

        await logActivity({
          userId: user.id,
          userName: user.name,
          action: "update",
          entity: "user",
          entityId: user.id,
          details: "Solicitud de código de recuperación de contraseña (6 dígitos)",
        });
      }

      // Always return a generic success message to avoid leaking account existence
      return reply.send({
        message:
          "Si el correo está registrado, enviamos un código de 6 dígitos para recuperar tu acceso.",
      });
    } catch (error) {
      fastify.log.error(error);
      return reply
        .status(500)
        .send({ error: "Error al procesar la recuperación de contraseña." });
    }
  });

  /**
   * POST /api/auth/verify-recovery-code
   * Validates the 6-digit recovery code and issues a JWT session token so the user
   * can access `/admin/settings` and update their password.
   */
  fastify.post("/auth/verify-recovery-code", async (request, reply) => {
    const { email, code } = request.body as { email?: string; code?: string };

    if (!email || !code) {
      return reply
        .status(400)
        .send({ error: "Correo electrónico y código de 6 dígitos requeridos." });
    }

    try {
      const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
      });

      if (
        !user ||
        !user.isActive ||
        !user.resetCode ||
        !user.resetCodeExpiresAt ||
        user.resetCodeExpiresAt.getTime() < Date.now()
      ) {
        return reply
          .status(401)
          .send({ error: "Código inválido o expirado. Solicitá uno nuevo." });
      }

      const isMatch = await bcrypt.compare(code.trim(), user.resetCode);
      if (!isMatch) {
        return reply.status(401).send({ error: "El código ingresado es incorrecto." });
      }

      // Clear the one-time recovery code after successful verification
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetCode: null,
          resetCodeExpiresAt: null,
        },
      });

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
        details: "Acceso mediante código de recuperación de 6 dígitos",
      });

      return reply.send({ token, user: payload });
    } catch (error) {
      fastify.log.error(error);
      return reply
        .status(500)
        .send({ error: "Error al verificar el código de recuperación." });
    }
  });

  /**
   * PUT /api/auth/password
   * Allows any authenticated user to update their own password from `/admin/settings`.
   */
  fastify.put(
    "/auth/password",
    { preHandler: [authenticate] },
    async (request, reply) => {
      const { newPassword } = request.body as { newPassword?: string };

      if (!newPassword || newPassword.length < 6) {
        return reply.status(400).send({
          error: "La nueva contraseña debe tener al menos 6 caracteres.",
        });
      }

      try {
        const passwordHash = await bcrypt.hash(newPassword, 10);
        await prisma.user.update({
          where: { id: request.user!.id },
          data: { passwordHash },
        });

        await logActivity({
          userId: request.user!.id,
          userName: request.user!.name,
          action: "update",
          entity: "user",
          entityId: request.user!.id,
          details: "Contraseña actualizada desde Configuración",
        });

        return reply.send({ message: "Contraseña actualizada correctamente." });
      } catch (error) {
        fastify.log.error(error);
        return reply
          .status(500)
          .send({ error: "Error al actualizar la contraseña." });
      }
    }
  );
}
