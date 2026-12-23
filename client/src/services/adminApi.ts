/**
 * Admin API Client for Analia Pasteleria
 *
 * Automatically attaches the JWT Bearer token from localStorage.
 */
import axios from "axios";
import {
  AdminUser,
  ArticleRecord,
  ContactMessage,
  DashboardSummary,
  GalleryImage,
  MediaItem,
  OrderRecord,
  OrderStatus,
  Product,
  PromotionBanner,
  SalesAnalyticsResponse,
  SiteSettingRecord,
  UserRole,
} from "../types";

export const API_ORIGIN =
  (process.env.REACT_APP_API_URL || "http://localhost:4000/api").replace(
    /\/api\/?$/,
    ""
  );
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:4000/api";

export const TOKEN_STORAGE_KEY = "analia_admin_token";
export const USER_STORAGE_KEY = "analia_admin_user";

export function resolveMediaUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("/uploads/")) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

const adminClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

adminClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export async function loginAdmin(email: string, password: string) {
  const res = await adminClient.post<{ token: string; user: AdminUser }>(
    "/auth/login",
    { email, password }
  );
  return res.data;
}

export async function fetchCurrentUser() {
  const res = await adminClient.get<{ user: AdminUser }>("/auth/me");
  return res.data.user;
}

/** Sends a password recovery request to email a random 6-digit code. */
export async function requestPasswordRecovery(email: string) {
  const res = await adminClient.post<{ message: string }>(
    "/auth/forgot-password",
    { email }
  );
  return res.data;
}

/** Verifies the 6-digit recovery code and returns a JWT + user profile. */
export async function verifyRecoveryCode(email: string, code: string) {
  const res = await adminClient.post<{ token: string; user: AdminUser }>(
    "/auth/verify-recovery-code",
    { email, code }
  );
  return res.data;
}

/** Updates the currently authenticated user's password from /admin/settings. */
export async function updateOwnPassword(newPassword: string) {
  const res = await adminClient.put<{ message: string }>("/auth/password", {
    newPassword,
  });
  return res.data;
}

// Dashboard
export async function fetchDashboardSummary() {
  const res = await adminClient.get<DashboardSummary>("/dashboard/summary");
  return res.data;
}

// Catalog (Products)
export async function fetchAdminProducts(category?: string) {
  const res = await adminClient.get<Product[]>("/products", {
    params: {
      includeInactive: "true",
      ...(category && category !== "all" ? { category } : {}),
    },
  });
  return res.data;
}

export async function createProduct(payload: Partial<Product>) {
  const res = await adminClient.post<Product>("/products", payload);
  return res.data;
}

export async function updateProduct(id: number, payload: Partial<Product>) {
  const res = await adminClient.put<Product>(`/products/${id}`, payload);
  return res.data;
}

export async function deleteProduct(id: number) {
  const res = await adminClient.delete<{ message: string; softDeleted?: boolean }>(
    `/products/${id}`
  );
  return res.data;
}

// Orders
export async function fetchOrders(params?: { status?: string; search?: string }) {
  const res = await adminClient.get<OrderRecord[]>("/orders", { params });
  return res.data;
}

export async function updateOrderStatus(
  id: number,
  status: OrderStatus,
  notes?: string
) {
  const res = await adminClient.patch<OrderRecord>(`/orders/${id}/status`, {
    status,
    notes,
  });
  return res.data;
}

// Analytics
export async function fetchSalesAnalytics(params: {
  granularity: "date" | "day" | "month" | "year";
  date?: string;
  month?: string;
  year?: string;
}) {
  const res = await adminClient.get<SalesAnalyticsResponse>("/analytics/sales", {
    params,
  });
  return res.data;
}

// Articles
export async function fetchArticles(params?: {
  status?: string;
  category?: string;
  search?: string;
}) {
  const res = await adminClient.get<ArticleRecord[]>("/articles", { params });
  return res.data;
}

export async function fetchArticleById(id: number) {
  const res = await adminClient.get<ArticleRecord>(`/articles/${id}`);
  return res.data;
}

export async function createArticle(payload: Partial<ArticleRecord>) {
  const res = await adminClient.post<ArticleRecord>("/articles", payload);
  return res.data;
}

export async function updateArticle(id: number, payload: Partial<ArticleRecord>) {
  const res = await adminClient.put<ArticleRecord>(`/articles/${id}`, payload);
  return res.data;
}

export async function deleteArticle(id: number) {
  const res = await adminClient.delete(`/articles/${id}`);
  return res.data;
}

export async function bulkActionArticles(
  ids: number[],
  action: "publish" | "draft" | "archive" | "delete"
) {
  const res = await adminClient.post("/articles/bulk", { ids, action });
  return res.data;
}

// Media Library
export async function fetchMediaItems() {
  const res = await adminClient.get<MediaItem[]>("/media");
  return res.data;
}

export async function uploadMediaFiles(files: File[]) {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  const res = await adminClient.post<MediaItem[]>("/media/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function updateMediaAlt(id: number, alt: string) {
  const res = await adminClient.patch<MediaItem>(`/media/${id}`, { alt });
  return res.data;
}

export async function deleteMediaItem(id: number) {
  const res = await adminClient.delete(`/media/${id}`);
  return res.data;
}

// Contacts
export async function fetchContactMessages(status?: string) {
  const res = await adminClient.get<ContactMessage[]>("/contacts", {
    params: status && status !== "all" ? { status } : undefined,
  });
  return res.data;
}

export async function updateContactMessage(
  id: number,
  payload: { status?: "unread" | "read" | "responded"; adminNotes?: string }
) {
  const res = await adminClient.patch<ContactMessage>(
    `/contacts/${id}`,
    payload
  );
  return res.data;
}

export async function deleteContactMessage(id: number) {
  const res = await adminClient.delete(`/contacts/${id}`);
  return res.data;
}

// Settings & Promotions
export async function fetchAdminSettings() {
  const res = await adminClient.get<SiteSettingRecord[]>("/settings");
  return res.data;
}

export async function saveAdminSettings(
  settings: { key: string; value: string; group?: string }[]
) {
  const res = await adminClient.put("/settings", { settings });
  return res.data;
}

export async function fetchPromotions() {
  const res = await adminClient.get<PromotionBanner[]>("/promotions");
  return res.data;
}

export async function createPromotion(payload: Partial<PromotionBanner>) {
  const res = await adminClient.post<PromotionBanner>("/promotions", payload);
  return res.data;
}

export async function updatePromotion(
  id: number,
  payload: Partial<PromotionBanner>
) {
  const res = await adminClient.put<PromotionBanner>(
    `/promotions/${id}`,
    payload
  );
  return res.data;
}

export async function deletePromotion(id: number) {
  const res = await adminClient.delete(`/promotions/${id}`);
  return res.data;
}

// Users
export async function fetchUsers() {
  const res = await adminClient.get<AdminUser[]>("/users");
  return res.data;
}

export async function createUser(payload: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}) {
  const res = await adminClient.post<AdminUser>("/users", payload);
  return res.data;
}

export async function updateUser(
  id: number,
  payload: Partial<{
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
  }>
) {
  const res = await adminClient.put<AdminUser>(`/users/${id}`, payload);
  return res.data;
}

export async function deleteUser(id: number) {
  const res = await adminClient.delete(`/users/${id}`);
  return res.data;
}

// SQLite Database Inspector
export async function fetchDbTables() {
  const res = await adminClient.get<{
    engine: string;
    tables: { name: string; label: string; rowCount: number }[];
  }>("/admin/db/tables");
  return res.data;
}

export async function fetchDbTableRows(
  tableName: string,
  page = 1,
  limit = 20
) {
  const res = await adminClient.get<{
    table: string;
    label: string;
    total: number;
    page: number;
    limit: number;
    rows: Record<string, unknown>[];
  }>(`/admin/db/tables/${tableName}`, { params: { page, limit } });
  return res.data;
}

// Admin Gallery Management (Photos & Videos — Admin only)
export async function fetchAdminGallery(category?: string) {
  const res = await adminClient.get<GalleryImage[]>("/gallery", {
    params: category && category !== "all" ? { category } : undefined,
  });
  return res.data;
}

export async function uploadGalleryFiles(
  files: File[],
  category: string,
  alt: string
) {
  const formData = new FormData();
  formData.append("category", category);
  formData.append("alt", alt);
  files.forEach((file) => formData.append("files", file));
  const res = await adminClient.post<GalleryImage[]>(
    "/gallery/upload",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60000,
    }
  );
  return res.data;
}

export async function updateGalleryItem(
  id: number,
  payload: {
    alt?: string;
    category?: string;
    src?: string;
    mediaType?: "image" | "video";
  }
) {
  const res = await adminClient.put<GalleryImage>(`/gallery/${id}`, payload);
  return res.data;
}

export async function deleteGalleryItem(id: number) {
  const res = await adminClient.delete(`/gallery/${id}`);
  return res.data;
}
