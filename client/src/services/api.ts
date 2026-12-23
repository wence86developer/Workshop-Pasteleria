/**
 * API Client Service for Analia Pasteleria
 *
 * Wraps Axios calls to the Fastify backend running on port 4000.
 * Provides typed functions for products, gallery, likes, reviews, and orders.
 */

import axios from "axios";
import {
  ArticleRecord,
  GalleryImage,
  OrderInfo,
  Product,
  PromotionBanner,
  Review,
} from "../types";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:4000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

/** Fetch all shop products (optionally filtered by category) */
export async function fetchProducts(category?: string): Promise<Product[]> {
  const params = category && category !== "all" ? { category } : {};
  const response = await apiClient.get<Product[]>("/products", { params });
  return response.data;
}

/** Fetch gallery images (optionally filtered by category) */
export async function fetchGalleryImages(category?: string): Promise<GalleryImage[]> {
  const url = category ? `/gallery/${category}` : "/gallery";
  const response = await apiClient.get<GalleryImage[]>(url);
  return response.data;
}

/** Toggle like on a gallery image */
export async function toggleImageLike(
  imageId: number,
  action: "like" | "unlike"
): Promise<{ id: number; likes: number }> {
  const response = await apiClient.post<{ id: number; likes: number }>(
    `/likes/${imageId}`,
    { action }
  );
  return response.data;
}

/** Fetch all customer reviews */
export async function fetchReviews(): Promise<Review[]> {
  const response = await apiClient.get<Review[]>("/reviews");
  return response.data;
}

/** Submit a new customer review */
export async function createReview(payload: {
  name: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const response = await apiClient.post<Review>("/reviews", payload);
  return response.data;
}

/** Order submission payload */
export interface CreateOrderPayload extends OrderInfo {
  items: {
    productId: number;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
}

/** Order submission response from backend */
export interface CreateOrderResponse {
  orderId: number;
  status?: string;
  message: string;
  emailSent?: boolean;
  whatsappSent?: boolean;
  whatsappUrl: string;
  mailtoUrl: string;
}

/** Create a new order and receive WhatsApp + Email URLs */
export async function createOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> {
  const response = await apiClient.post<CreateOrderResponse>("/orders", payload);
  return response.data;
}

/** Submit a contact/event inquiry message to SQLite */
export async function submitContactMessage(payload: {
  name: string;
  email: string;
  phone: string;
  eventType: string;
  message: string;
}) {
  const response = await apiClient.post("/contacts", payload);
  return response.data;
}

/** Fetch public site settings */
export async function fetchPublicSettings(): Promise<Record<string, string>> {
  const response = await apiClient.get<Record<string, string>>(
    "/settings/public"
  );
  return response.data;
}

/** Fetch active promotional banners */
export async function fetchActivePromotions(): Promise<PromotionBanner[]> {
  const response = await apiClient.get<PromotionBanner[]>("/promotions", {
    params: { active: "true" },
  });
  return response.data;
}

/** Fetch published articles/updates for the public storefront */
export async function fetchPublicArticles(params?: {
  category?: string;
  search?: string;
  limit?: number;
}): Promise<ArticleRecord[]> {
  const response = await apiClient.get<ArticleRecord[]>("/articles/public", {
    params,
  });
  return response.data;
}

/** Fetch a single published article by its SEO slug */
export async function fetchPublicArticleBySlug(
  slug: string
): Promise<ArticleRecord> {
  const response = await apiClient.get<ArticleRecord>(
    `/articles/public/${encodeURIComponent(slug)}`
  );
  return response.data;
}
