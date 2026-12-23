/**
 * Fallback & Placeholder Data for Analia Pasteleria
 *
 * Used as fallback if the backend API is unreachable, and for static
 * section content (About Us, Location, Gallery categories).
 * Clearly marked for easy replacement with real business content.
 */

import { GalleryImage, Product, Review } from "../types";

/** Gallery category metadata */
export const GALLERY_CATEGORIES = [
  { id: "cakes", label: "Tortas" },
  { id: "cakes-decorados", label: "Tortas Especiales" },
  { id: "wedding", label: "Tortas de Boda" },
  { id: "cupcakes", label: "Cupcakes" },
  { id: "tarts", label: "Tartas" },
  { id: "desserts", label: "Postres" },
  { id: "dessert-tables", label: "Mesas Dulces" },
  { id: "cold-sandwiches", label: "Sándwiches Fríos" },
] as const;

/** Shop category metadata */
export const SHOP_CATEGORIES = [
  { id: "all", label: "Todos" },
  { id: "cakes", label: "Tortas" },
  { id: "cakes-decorados", label: "Marquises" },
  { id: "cupcakes", label: "Cupcakes" },
  { id: "desserts", label: "Postres" },
  { id: "brownies-decorados", label: "Brownies Especiales" },
  { id: "tarts", label: "Tartas" },
  { id: "cold-sandwiches", label: "Sándwiches Fríos" },
] as const;

/** Bakery contact & location info (PLACEHOLDER — replace with real info) */
export const BAKERY_INFO = {
  name: "Analia Guzmán",
  email: "wence86garcia@gmail.com",
  phone: "+54 11 5867 9980",
  whatsappNumber: "+54 11 5867 9980",
  address: "Av. Presidente Castillo 1518, San Fernando Valle Catamarca, Catamarca",
  hours: "Martes a Sabados: 9:00 hs - 20:00 hs",
  // PLACEHOLDER image for About Us chef portrait
  chefImage:
    "/img/analia.jpeg",
  // PLACEHOLDER image for Bakery storefront in Location section
  storefrontImage:
    "/img/local.jpg",
  // Google Maps embed URL (Palermo, Buenos Aires placeholder)
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.667748372512!2d-65.75461988822616!3d-28.459430459499107!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94242f491e1fea8d%3A0x1aafa027b8a8a3af!2sAv.%20Pres.%20Castillo%201520%2C%20K4700%20San%20Fernando%20del%20Valle%20de%20Catamarca%2C%20Catamarca!5e0!3m2!1ses!2sar!4v1796061637660!5m2!1ses!2sar",
};

/** Fallback products if backend is offline */
export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Torta Red Velvet Clásica",
    description:
      "Bizcochuelo aterciopelado de cacao suave relleno con frosting artesanal de queso crema.",
    ingredients: ["Harina orgánica", "Cacao amargo", "Queso crema", "Azúcar", "Manteca", "Vainilla natural"],
    price: 40.00,
    image:
      "/img/torta11.jpg",
    category: "cakes",
  },
  {
    id: 2,
    name: "Caja x6 Cupcakes de Oreo",
    description: "Delicados cupcakes de chocolate con buttercream de merengue suizo y galleta oreo.",
    ingredients: ["Manteca", "Azúcar impalpable", "Claras pasteurizadas", "Agua de rosas"],
    price: 35.0,
    image:
      "/img/cupcakes13.jpeg",
    image2:
      "/img/cupcakes14.jpeg",
    category: "cupcakes",
  },
  {
    id: 3,
    name: "Tarta Lemon Pie Merengada",
    description: "Masa sablée crujiente, curd cremoso de limones y merengue italiano.",
    ingredients: ["Limones frescos", "Manteca francesa", "Yemas de huevo", "Merengue italiano"],
    price: 32.0,
    image:
      "/img/tarta10.jpeg",
    image2:
      "/img/tarta11.jpeg",
    category: "tarts",
  },
  {
    id: 4,
    name: "Tarta Pastafrola de frutos rojos",
    description: "Masa sablée crujiente, mermelada casera de frutos rojos.",
    ingredients: ["Frutos Rojos", "Manteca francesa","Azucar", "Yemas de huevo", "Ralladura de limón"],
    price: 37.0,
    image:
      "/img/tarta1.jpg",
    image2:
      "/img/tarta2.jpg",
    category: "tarts",
  },
  {
    id: 5,
    name: "Marquise de frutos rojos",
    description: "Masa de chocolate húmedo, Dulce de leche, mermelada casera de frutos rojos y frutos de decoracion.",
    ingredients: ["Chocolate semiamargo","Frutos Rojos", "Manteca francesa","Azucar","Yemas de huevo", "Crema Batida","Dulce de leche"],
    price: 37.0,
    image:
      "/img/marquise4.jpeg",
    category: "cakes-decorados",
  },
  {
    id: 6,
    name: "Marquise Chocolate",
    description: "Masa chocolate húmedo, crema de leche y chocolate intenso.",
    ingredients: ["Chocolate semiamargo","Manteca francesa","Azucar", "Yemas de huevo","Crema Batida","Dulce de leche"],
    price: 37.0,
    image:
      "/img/marquise3.jpeg",
    category: "cakes-decorados",
  },
  {
    id: 7,
    name: "Tiramisú",
    description: "Postre Italiano de vainillas humedas, café, crema de leche.",
    ingredients: ["vainilla","Café","Azucar", "Cacao","Crema Batida","Dulce de leche"],
    price: 27.0,
    image:
      "/img/postre10.jpeg",
    image2:
      "/img/postre11.jpeg",
    category: "desserts",
  },
  {
    id: 8,
    name: "Chiskey de frutos rojos",
    description: "Masa sablée crujiente, mermelada casera de frutos rojos.",
    ingredients: ["Frutos Rojos", "Manteca francesa","Azucar","Queso crema"],
    price: 30.0,
    image:
      "/img/postre12.jpeg",
    image2:
      "/img/postre13.jpeg",
    category: "desserts",
  },
  {
    id: 9,
    name: "Brownie",
    description: "Masa chocolate húmedo, merengue italiano.",
    ingredients: ["Chocolate semiamargo", "Manteca francesa","Azucar","Huevo","Nueces picadas"],
    price: 27.0,
    image:
      "/img/brownie.jpeg",
    image2:
      "/img/brownie2.jpeg",
    category: "brownies-decorados",
  },
];

/** Fallback gallery images if backend is offline */
export const FALLBACK_GALLERY: GalleryImage[] = [
  { id: 1, src: "/img/torta0.png", alt: "Torta artesanal 1", category: "cakes", likes: 0 },
  { id: 2, src: "/img/torta1.jpg", alt: "Torta artesanal 2", category: "cakes", likes: 0 },
  { id: 3, src: "/img/torta2.jpg", alt: "Torta artesanal 3", category: "cakes", likes: 0 },
  { id: 4, src: "/img/torta3.jpg", alt: "Torta artesanal 4", category: "cakes", likes: 0 },
  { id: 5, src: "/img/torta4.jpg", alt: "Torta artesanal 5", category: "cakes", likes: 0 },
  { id: 6, src: "/img/torta5.jpg", alt: "Torta artesanal 6", category: "cakes", likes: 0 },
  { id: 7, src: "/img/torta6.jpg", alt: "Torta artesanal 7", category: "cakes", likes: 0 },
  { id: 8, src: "/img/torta7.jpg", alt: "Torta artesanal 8", category: "cakes", likes: 0 },
  { id: 9, src: "/img/torta8.jpg", alt: "Torta artesanal 9", category: "cakes", likes: 0 },
  { id: 10, src: "/img/torta9.jpg", alt: "Torta artesanal 10", category: "cakes", likes: 0 },
  { id: 11, src: "/img/cumple1.jpg", alt: "Torta especial de cumpleaños 1", category: "cakes-decorados", likes: 0 },
  { id: 13, src: "/img/cumple3.jpg", alt: "Torta especial de cumpleaños 3", category: "cakes-decorados", likes: 0 },
  { id: 15, src: "/img/cumple5.jpg", alt: "Torta especial de cumpleaños 5", category: "cakes-decorados", likes: 0 },
  { id: 16, src: "/img/boda1.jpg", alt: "Torta de boda 1", category: "wedding", likes: 0 },
  { id: 17, src: "/img/boda2.jpg", alt: "Torta de boda 2", category: "wedding", likes: 0 },
  { id: 18, src: "/img/boda3.jpg", alt: "Torta de boda 3", category: "wedding", likes: 0 },
  { id: 19, src: "/img/boda4.jpg", alt: "Torta de boda 4", category: "wedding", likes: 0 },
  { id: 20, src: "/img/boda5.jpg", alt: "Torta de boda 5", category: "wedding", likes: 0 },
  { id: 21, src: "/img/tarta1.jpg", alt: "Tarta artesanal 1", category: "tarts", likes: 0 },
  { id: 22, src: "/img/tarta2.jpg", alt: "Tarta artesanal 2", category: "tarts", likes: 0 },
  { id: 23, src: "/img/tarta3.jpg", alt: "Tarta artesanal 3", category: "tarts", likes: 0 },
  { id: 24, src: "/img/postre1.jpg", alt: "Postre artesanal 1", category: "desserts", likes: 0 },
  { id: 25, src: "/img/postre2.jpg", alt: "Postre artesanal 2", category: "desserts", likes: 0 },
  { id: 26, src: "/img/postre3.jpg", alt: "Postre artesanal 3", category: "desserts", likes: 0 },
  { id: 27, src: "/img/postre4.jpg", alt: "Postre artesanal 4", category: "desserts", likes: 0 },
  { id: 28, src: "/img/postre5.jpg", alt: "Postre artesanal 5", category: "desserts", likes: 0 },
  { id: 29, src: "/img/postre6.jpg", alt: "Postre artesanal 6", category: "desserts", likes: 0 },
  { id: 30, src: "/img/postre7.jpg", alt: "Postre artesanal 7", category: "desserts", likes: 0 },
  { id: 31, src: "/img/mesa1.jpg", alt: "Mesa dulce 1", category: "dessert-tables", likes: 0 },
  { id: 32, src: "/img/mesa2.jpg", alt: "Mesa dulce 2", category: "dessert-tables", likes: 0 },
  { id: 33, src: "/img/mesa3.jpg", alt: "Mesa dulce 3", category: "dessert-tables", likes: 0 },
  { id: 34, src: "/img/mesa4.jpg", alt: "Mesa dulce 4", category: "dessert-tables", likes: 0 },
  { id: 35, src: "/img/mesa5.jpg", alt: "Mesa dulce 5", category: "dessert-tables", likes: 0 },
  { id: 36, src: "/img/mesa6.jpg", alt: "Mesa dulce 6", category: "dessert-tables", likes: 0 },
  { id: 37, src: "/img/mesa7.jpg", alt: "Mesa dulce 7", category: "dessert-tables", likes: 0 },
  { id: 38, src: "/img/mesa8.jpg", alt: "Mesa dulce 8", category: "dessert-tables", likes: 0 },
  { id: 39, src: "/img/mesa9.jpg", alt: "Mesa dulce 9", category: "dessert-tables", likes: 0 },
  { id: 40, src: "/img/mesa10.jpg", alt: "Mesa dulce 10", category: "dessert-tables", likes: 0 },
  { id: 41, src: "/img/mesa11.jpg", alt: "Mesa dulce 11", category: "dessert-tables", likes: 0 },
  { id: 42, src: "/img/frio1.jpg", alt: "Sándwiches fríos 1", category: "cold-sandwiches", likes: 0 },
  { id: 43, src: "/img/frio2.jpg", alt: "Sándwiches fríos 2", category: "cold-sandwiches", likes: 0 },
  { id: 45, src: "/img/frio4.jpg", alt: "Sándwiches fríos 4", category: "cold-sandwiches", likes: 0 },
];

/** Fallback reviews if backend is offline */
export const FALLBACK_REVIEWS: Review[] = [
  {
    id: 1,
    name: "Sofía Martínez",
    rating: 5,
    comment:
      "Encargamos nuestra torta de bodas en Analia Pasteleria y superó todas nuestras expectativas.",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Lucas Fernández",
    rating: 5,
    comment:
      "Los cupcakes de rosa y vainilla son los mejores que probé. Ingredientes 100% naturales.",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Matias Garcia",
    rating: 5,
    comment:
      "Mi hija le encanto su mesa dulce y torta de Halloween, 100% recomendable. Muy agradecido con la atención y la calidad de los productos.",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Mara Bustamante Molina",
    rating: 5,
    comment:
      "Mi torta de 15 años fue increíble, todos lo disfrutaron. Recomendable.",
    createdAt: new Date().toISOString(),
  },
];

export const DISMISSED_PLACEHOLDERS_KEY =
  "analia_dismissed_placeholder_products";

export type CatalogProduct = Product & {
  isPlaceholder?: boolean;
  placeholderId?: number;
};

/** Returns placeholder product IDs that were retired or deleted by an admin. */
export function getDismissedPlaceholderIds(): number[] {
  try {
    const raw = localStorage.getItem(DISMISSED_PLACEHOLDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Marks a placeholder product ID as dismissed so it is not shown again. */
export function dismissPlaceholderId(id: number): void {
  try {
    const current = getDismissedPlaceholderIds();
    if (!current.includes(id)) {
      localStorage.setItem(
        DISMISSED_PLACEHOLDERS_KEY,
        JSON.stringify([...current, id])
      );
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Merges database products with fixed `FALLBACK_PRODUCTS`, omitting any
 * placeholder that was already saved to the database (matched by name) or dismissed.
 */
export function mergeWithFallbackProducts(
  dbProducts: Product[]
): CatalogProduct[] {
  const dismissed = getDismissedPlaceholderIds();
  const existingNames = new Set(
    dbProducts.map((p) => p.name.trim().toLowerCase())
  );

  const placeholders: CatalogProduct[] = FALLBACK_PRODUCTS.filter(
    (fp) =>
      !dismissed.includes(fp.id) &&
      !existingNames.has(fp.name.trim().toLowerCase())
  ).map((fp) => ({
    ...fp,
    id: -fp.id, // Synthetic negative ID to avoid colliding with SQLite IDs
    stock: fp.stock ?? 10,
    isActive: fp.isActive ?? true,
    isPlaceholder: true,
    placeholderId: fp.id,
  }));

  return [...dbProducts, ...placeholders];
}
