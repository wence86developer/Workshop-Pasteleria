import { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";

export type UserRole = "admin" | "editor" | "author" | "order_manager";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

declare module "fastify" {
  interface FastifyRequest {
    user?: AuthUser;
  }
}

export const JWT_SECRET =
  process.env.JWT_SECRET || "analia-pasteleria-dev-secret-change-in-prod";

/**
 * Verifies the Bearer JWT token and attaches request.user.
 */
export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return reply.status(401).send({ error: "No autorizado. Iniciá sesión." });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    request.user = decoded;
  } catch {
    return reply
      .status(401)
      .send({ error: "Sesión expirada o token inválido." });
  }
}

/**
 * Returns a preHandler that checks if the authenticated user has one of the allowed roles.
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.status(401).send({ error: "No autorizado." });
    }
    if (!allowedRoles.includes(request.user.role)) {
      return reply.status(403).send({
        error: "No tenés permisos suficientes para realizar esta acción.",
      });
    }
  };
}
