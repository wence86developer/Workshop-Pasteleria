import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface LogActivityParams {
  userId?: number;
  userName: string;
  action: "create" | "update" | "delete" | "status_change" | "login";
  entity:
    | "product"
    | "order"
    | "article"
    | "media"
    | "gallery"
    | "contact"
    | "settings"
    | "user"
    | "promotion";
  entityId?: string | number;
  details: string;
}

/**
 * Records an admin/staff action in the ActivityLog table.
 * Swallows errors so logging never breaks the primary operation.
 */
export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId ?? null,
        userName: params.userName,
        action: params.action,
        entity: params.entity,
        entityId:
          params.entityId !== undefined ? String(params.entityId) : null,
        details: params.details,
      },
    });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
}
