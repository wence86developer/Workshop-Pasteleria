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
  { id: "muffins", label: "Muffins" },
  { id: "desserts", label: "Postres" },
  { id: "dessert-tables", label: "Mesas Dulces" },
  { id: "cold-sandwiches", label: "Sándwiches Fríos" },
] as const;

/** Shop category metadata */
export const SHOP_CATEGORIES = [
  { id: "all", label: "Todos" },
  { id: "cakes", label: "Tortas" },
  { id: "cupcakes", label: "Cupcakes" },
  { id: "desserts", label: "Postres" },
  { id: "tarts", label: "Tartas" },
  { id: "cold-sandwiches", label: "Sándwiches Fríos" },
] as const;

/** Bakery contact & location info (PLACEHOLDER — replace with real info) */
export const BAKERY_INFO = {
  name: "Analia Guzmán",
  email: "info@analiapasteleria.com",
  phone: "+54 3834 04-3554",
  whatsappNumber: "+54 3834 04-3554",
  address: "Av. Presidente Castillo 1518, San Fernando Valle Catamarca, Catamarca",
  hours: "Martes a Sabados: 9:00 hs - 20:00 hs",
  // PLACEHOLDER image for About Us chef portrait
  chefImage:
    "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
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
    ingredients: ["Harina orgánica", "Cacao amargo", "Queso crema", "Manteca", "Vainilla natural"],
    price: 42.00,
    image:
      "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=800&q=80",
    category: "cakes",
  },
  {
    id: 2,
    name: "Caja x6 Cupcakes de Rosa & Vainilla",
    description: "Delicados cupcakes de vainilla con buttercream de merengue suizo.",
    ingredients: ["Manteca", "Azúcar impalpable", "Claras pasteurizadas", "Agua de rosas"],
    price: 22.0,
    image:
      "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=800&q=80",
    category: "cupcakes",
  },
  {
    id: 3,
    name: "Tarta Lemon Pie Merengada",
    description: "Masa sablée crujiente, curd cremoso de limones y merengue italiano.",
    ingredients: ["Limones frescos", "Manteca francesa", "Yemas de huevo", "Merengue italiano"],
    price: 32.0,
    image:
      "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=800&q=80",
    category: "tarts",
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
  { id: 12, src: "/img/cumple2.jpg", alt: "Torta especial de cumpleaños 2", category: "cakes-decorados", likes: 0 },
  { id: 13, src: "/img/cumple3.jpg", alt: "Torta especial de cumpleaños 3", category: "cakes-decorados", likes: 0 },
  { id: 14, src: "/img/cumple4.jpg", alt: "Torta especial de cumpleaños 4", category: "cakes-decorados", likes: 0 },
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
  { id: 44, src: "/img/frio3.jpg", alt: "Sándwiches fríos 3", category: "cold-sandwiches", likes: 0 },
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
