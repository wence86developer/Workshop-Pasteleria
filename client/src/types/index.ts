/**
 * Shared TypeScript Interfaces for Analia Pasteleria
 */

/** Product category identifiers (aligned with SHOP_CATEGORIES in data/placeholders.ts) */
export type ProductCategory =
  | "cakes"
  | "cupcakes"
  | "tarts"
  | "wedding"
  | "cold-sandwiches"
  | "cakes-decorados"
  | "desserts"
  | "brownies-decorados";

/** Gallery category identifiers */
export type GalleryCategory =
  | "cakes"
  | "cakes-decorados"
  | "wedding"
  | "cupcakes"
  | "tarts"
  | "muffins"
  | "desserts"
  | "dessert-tables"
  | "cold-sandwiches";

/**
 * Product displayed in the Shop.
 * Image Storage Note:
 * - Uploaded images are saved in `server/uploads/` and served at `/uploads/<filename>`.
 * - Static fallback images live in `client/public/img/`.
 */
export interface Product {
  id: number;
  name: string;
  description: string;
  ingredients: string[];
  price: number;
  image: string;
  image2?: string;
  category: ProductCategory;
  stock?: number;
  isActive?: boolean;
}

/** Item stored in the Shopping Cart */
export interface CartItem {
  product: Product;
  quantity: number;
}

/** Customer information for checkout */
export interface OrderInfo {
  firstName: string;
  lastName: string;
  address: string;
  phone: string;
  email: string;
  deliveryMethod: "pickup" | "shipping";
}

/** Image or video displayed in the Gallery section */
export interface GalleryImage {
  id: number;
  src: string;
  alt: string;
  category: GalleryCategory;
  mediaType?: "image" | "video";
  likes: number;
  isLiked?: boolean;
}

/** Customer review displayed in the Reviews section */
export interface Review {
  id: number;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

/** Admin & Staff Roles */
export type UserRole = "admin" | "editor" | "author" | "order_manager";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export type OrderStatus =
  | "pending"
  | "in_preparation"
  | "ready_for_pickup"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderRecord {
  id: number;
  firstName: string;
  lastName: string;
  address: string;
  phone: string;
  email: string;
  deliveryMethod: "pickup" | "shipping";
  total: number;
  status: OrderStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: {
    id: number;
    productId: number;
    quantity: number;
    price: number;
    product?: { id: number; name: string; image: string };
  }[];
}

export interface ArticleRecord {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: "draft" | "published" | "archived";
  category: string;
  tags: string[];
  featuredImage: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  authorId: number;
  author?: { id: number; name: string };
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: number;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  alt: string;
  createdAt: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  eventType: string;
  message: string;
  status: "unread" | "read" | "responded";
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromotionBanner {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  buttonText: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface SiteSettingRecord {
  key: string;
  value: string;
  group: string;
  updatedAt?: string;
}

export interface ActivityLogEntry {
  id: number;
  userId?: number | null;
  userName: string;
  action: string;
  entity: string;
  entityId?: string | null;
  details: string;
  createdAt: string;
}

export interface DashboardSummary {
  metrics: {
    totalProducts: number;
    lowStockProducts: number;
    pendingOrders: number;
    totalOrders: number;
    unreadMessages: number;
    publishedArticles: number;
    draftArticles: number;
    monthlyRevenue: number;
  };
  recentActivity: ActivityLogEntry[];
}

export interface SalesAnalyticsResponse {
  range: {
    startDate: string;
    endDate: string;
    granularity: string;
  };
  summary: {
    totalRevenue: number;
    totalOrders: number;
    averageTicket: number;
  };
  byCategory: { category: string; revenue: number }[];
  byStatus: { status: string; count: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  timeline: { label: string; revenue: number }[];
}
