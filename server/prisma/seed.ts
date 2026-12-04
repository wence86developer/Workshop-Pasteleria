/**
 * Prisma Database Seed Script
 *
 * Populates SQLite database with initial placeholder products,
 * gallery images, and sample customer reviews for Analia Pasteleria.
 * Run with: npx prisma db seed
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/** Replace gallery rows only. Leaves products, reviews, and orders untouched. */
async function seedGalleryImages() {
  await prisma.galleryImage.deleteMany();

  const galleryImages = [
    { src: "/img/torta0.png", alt: "Torta artesanal 1", category: "cakes", likes: 0 },
    { src: "/img/torta1.jpg", alt: "Torta artesanal 2", category: "cakes", likes: 0 },
    { src: "/img/torta2.jpg", alt: "Torta artesanal 3", category: "cakes", likes: 0 },
    { src: "/img/torta3.jpg", alt: "Torta artesanal 4", category: "cakes", likes: 0 },
    { src: "/img/torta4.jpg", alt: "Torta artesanal 5", category: "cakes", likes: 0 },
    { src: "/img/torta5.jpg", alt: "Torta artesanal 6", category: "cakes", likes: 0 },
    { src: "/img/torta6.jpg", alt: "Torta artesanal 7", category: "cakes", likes: 0 },
    { src: "/img/torta7.jpg", alt: "Torta artesanal 8", category: "cakes", likes: 0 },
    { src: "/img/torta8.jpg", alt: "Torta artesanal 9", category: "cakes", likes: 0 },
    { src: "/img/torta9.jpg", alt: "Torta artesanal 10", category: "cakes", likes: 0 },
    { src: "/img/cumple1.jpg", alt: "Torta especial de cumpleaños 1", category: "cakes-decorados", likes: 0 },
    { src: "/img/cumple2.jpg", alt: "Torta especial de cumpleaños 2", category: "cakes-decorados", likes: 0 },
    { src: "/img/cumple3.jpg", alt: "Torta especial de cumpleaños 3", category: "cakes-decorados", likes: 0 },
    { src: "/img/cumple4.jpg", alt: "Torta especial de cumpleaños 4", category: "cakes-decorados", likes: 0 },
    { src: "/img/cumple5.jpg", alt: "Torta especial de cumpleaños 5", category: "cakes-decorados", likes: 0 },
    { src: "/img/boda1.jpg", alt: "Torta de boda 1", category: "wedding", likes: 0 },
    { src: "/img/boda2.jpg", alt: "Torta de boda 2", category: "wedding", likes: 0 },
    { src: "/img/boda3.jpg", alt: "Torta de boda 3", category: "wedding", likes: 0 },
    { src: "/img/boda4.jpg", alt: "Torta de boda 4", category: "wedding", likes: 0 },
    { src: "/img/boda5.jpg", alt: "Torta de boda 5", category: "wedding", likes: 0 },
    { src: "/img/tarta1.jpg", alt: "Tarta artesanal 1", category: "tarts", likes: 0 },
    { src: "/img/tarta2.jpg", alt: "Tarta artesanal 2", category: "tarts", likes: 0 },
    { src: "/img/tarta3.jpg", alt: "Tarta artesanal 3", category: "tarts", likes: 0 },
    { src: "/img/postre1.jpg", alt: "Postre artesanal 1", category: "desserts", likes: 0 },
    { src: "/img/postre2.jpg", alt: "Postre artesanal 2", category: "desserts", likes: 0 },
    { src: "/img/postre3.jpg", alt: "Postre artesanal 3", category: "desserts", likes: 0 },
    { src: "/img/postre4.jpg", alt: "Postre artesanal 4", category: "desserts", likes: 0 },
    { src: "/img/postre5.jpg", alt: "Postre artesanal 5", category: "desserts", likes: 0 },
    { src: "/img/postre6.jpg", alt: "Postre artesanal 6", category: "desserts", likes: 0 },
    { src: "/img/postre7.jpg", alt: "Postre artesanal 7", category: "desserts", likes: 0 },
    { src: "/img/mesa1.jpg", alt: "Mesa dulce 1", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa2.jpg", alt: "Mesa dulce 2", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa3.jpg", alt: "Mesa dulce 3", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa4.jpg", alt: "Mesa dulce 4", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa5.jpg", alt: "Mesa dulce 5", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa6.jpg", alt: "Mesa dulce 6", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa7.jpg", alt: "Mesa dulce 7", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa8.jpg", alt: "Mesa dulce 8", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa9.jpg", alt: "Mesa dulce 9", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa10.jpg", alt: "Mesa dulce 10", category: "dessert-tables", likes: 0 },
    { src: "/img/mesa11.jpg", alt: "Mesa dulce 11", category: "dessert-tables", likes: 0 },
    { src: "/img/frio1.jpg", alt: "Sándwiches fríos 1", category: "cold-sandwiches", likes: 0 },
    { src: "/img/frio2.jpg", alt: "Sándwiches fríos 2", category: "cold-sandwiches", likes: 0 },
    { src: "/img/frio3.jpg", alt: "Sándwiches fríos 3", category: "cold-sandwiches", likes: 0 },
    { src: "/img/frio4.jpg", alt: "Sándwiches fríos 4", category: "cold-sandwiches", likes: 0 },
  ];

  for (const img of galleryImages) {
    await prisma.galleryImage.create({ data: img });
  }
}

async function main() {
  if (process.argv.includes("--gallery-only")) {
    console.log("🖼️ Reloading gallery images only...");
    await seedGalleryImages();
    console.log("✅ Gallery images reloaded");
    return;
  }

  console.log("🌱 Seeding Analia Pasteleria database...");

  // Clear existing data to ensure idempotency
  await prisma.activityLog.deleteMany();
  await prisma.article.deleteMany();
  await prisma.user.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.promotionBanner.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.galleryImage.deleteMany();
  await prisma.review.deleteMany();

  // Seed Products (12 items across categories)
  const products = [
    {
      name: "Torta Red Velvet Clásica",
      description:
        "Bizcochuelo aterciopelado de cacao suave relleno con frosting artesanal de queso crema y vainilla.",
      ingredients: JSON.stringify([
        "Harina orgánica",
        "Cacao amargo",
        "Queso crema",
        "Manteca",
        "Vainilla natural",
      ]),
      price: 42.0,
      image:
        "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=800&q=80",
      category: "cakes",
    },
    {
      name: "Torta Chocotorta Gourmet",
      description:
        "Nuestra versión elevada del clásico argentino con capas de dulce de leche artesanal y crema mascarpone.",
      ingredients: JSON.stringify([
        "Dulce de leche artesanal",
        "Queso mascarpone",
        "Galletitas de cacao",
        "Café espresso",
      ]),
      price: 38.0,
      image:
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
      category: "cakes",
    },
    {
      name: "Torta de Frutos Rojos & Chantilly",
      description:
        "Capas de genoise de vainilla, crema chantilly fresca y compota casera de frambuesas y arándanos.",
      ingredients: JSON.stringify([
        "Frambuesas frescas",
        "Arándanos",
        "Crema de leche",
        "Huevos de campo",
        "Vainilla de Madagascar",
      ]),
      price: 45.0,
      image:
        "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80",
      category: "cakes",
    },
    {
      name: "Caja x6 Cupcakes de Rosa & Vainilla",
      description:
        "Delicados cupcakes de vainilla coronados con buttercream de merengue suizo en tonos pastel.",
      ingredients: JSON.stringify([
        "Manteca",
        "Azúcar impalpable",
        "Claras pasteurizadas",
        "Esencia de vainilla",
        "Agua de rosas",
      ]),
      price: 22.0,
      image:
        "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=800&q=80",
      category: "cupcakes",
    },
    {
      name: "Caja x6 Cupcakes Chocolate Belga",
      description:
        "Cupcakes húmedos de chocolate negro 70% con centro líquido de ganache y topping de avellanas.",
      ingredients: JSON.stringify([
        "Chocolate belga 70%",
        "Crema fresca",
        "Avellanas tostadas",
        "Harina 0000",
      ]),
      price: 24.0,
      image:
        "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=80",
      category: "cupcakes",
    },
    {
      name: "Tarta Lemon Pie Merengada",
      description:
        "Masa sablée crujiente, curd cremoso de limones frescos y merengue italiano sopleteado.",
      ingredients: JSON.stringify([
        "Limones frescos",
        "Manteca francesa",
        "Yemas de huevo",
        "Merengue italiano",
      ]),
      price: 32.0,
      image:
        "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=800&q=80",
      category: "tarts",
    },
    {
      name: "Tarta de Frutillas & Pastelera",
      description:
        "Base crocante de almendras, crema pastelera a la vainilla y frutillas frescas de estación.",
      ingredients: JSON.stringify([
        "Frutillas seleccionadas",
        "Harina de almendras",
        "Leche entera",
        "Vainilla en rama",
      ]),
      price: 34.0,
      image:
        "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
      category: "tarts",
    },
    {
      name: "Tarta de Maracuyá & Chocolate Blanco",
      description:
        "Equilibrio perfecto entre la acidez tropical del maracuyá y la suavidad del ganache de chocolate blanco.",
      ingredients: JSON.stringify([
        "Pulpa de maracuyá",
        "Chocolate blanco",
        "Manteca",
        "Crema de leche",
      ]),
      price: 36.0,
      image:
        "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80",
      category: "tarts",
    },
    {
      name: "Torta de Bodas Floral 3 Pisos",
      description:
        "Diseño exclusivo en buttercream liso con flores naturales orgánicas. Sabores a elección.",
      ingredients: JSON.stringify([
        "Bizcochuelo a elección",
        "Buttercream suizo",
        "Flores comestibles",
        "Relleno gourmet",
      ]),
      price: 185.0,
      image:
        "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=800&q=80",
      category: "wedding",
    },
    {
      name: "Torta de Bodas Minimalista Oro",
      description:
        "Elegante torta de dos pisos con detalles en lámina de oro comestible y textura espatulada.",
      ingredients: JSON.stringify([
        "Vainilla & almendras",
        "Ganache blanco",
        "Oro comestible 24k",
        "Compota de durazno",
      ]),
      price: 145.0,
      image:
        "https://images.unsplash.com/photo-1522767131594-6b7e96848fba?auto=format&fit=crop&w=800&q=80",
      category: "wedding",
    },
    {
      name: "Sándwiches de Miga Jamón & Queso (x12)",
      description:
        "Pan de miga artesanal ultrafino con jamón cocido natural, queso tybo y manteca pomada.",
      ingredients: JSON.stringify([
        "Pan de miga artesanal",
        "Jamón cocido natural",
        "Queso tybo",
        "Mayonesa casera",
      ]),
      price: 26.0,
      image:
        "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
      category: "cold-sandwiches",
    },
    {
      name: "Sándwiches Gourmet Salmón & Rúcula (x12)",
      description:
        "Delicados sándwiches fríos con salmón ahumado, queso crema con ciboulette y hojas frescas de rúcula.",
      ingredients: JSON.stringify([
        "Salmón ahumado",
        "Queso crema",
        "Ciboulette",
        "Rúcula fresca",
        "Pan integral",
      ]),
      price: 35.0,
      image:
        "https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=800&q=80",
      category: "cold-sandwiches",
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  await seedGalleryImages();

  // Seed Sample Reviews
  const reviews = [
    {
      name: "Sofía Martínez",
      rating: 5,
      comment:
        "Encargamos nuestra torta de bodas en Analia Pasteleria y superó todas nuestras expectativas. No solo era una obra de arte, el sabor era increíble.",
    },
    {
      name: "Lucas Fernández",
      rating: 5,
      comment:
        "Los cupcakes de rosa y vainilla son los mejores que probé. Se nota muchísimo la calidad de los ingredientes naturales.",
    },
    {
      name: "Valentina Gómez",
      rating: 5,
      comment:
        "Contratamos la mesa dulce y los sándwiches fríos para el cumpleaños de mi mamá. Todo llegó puntual, fresco y con una presentación soñada.",
    },
    {
      name: "Martín Rodríguez",
      rating: 4,
      comment:
        "La tarta Lemon Pie tiene el equilibrio justo de acidez y dulzor. Un clásico imperdible de la pastelería.",
    },
  ];

  for (const rev of reviews) {
    await prisma.review.create({ data: rev });
  }

  // Seed Admin & Staff Users
  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const editorPasswordHash = await bcrypt.hash("Editor123!", 10);
  const ordersPasswordHash = await bcrypt.hash("Pedidos123!", 10);

  const adminUser = await prisma.user.create({
    data: {
      name: "Analia Guzmán (Admin)",
      email: "admin@analiapasteleria.com",
      passwordHash: adminPasswordHash,
      role: "admin",
      isActive: true,
    },
  });

  await prisma.user.create({
    data: {
      name: "Lucía Editor",
      email: "editor@analiapasteleria.com",
      passwordHash: editorPasswordHash,
      role: "editor",
      isActive: true,
    },
  });

  await prisma.user.create({
    data: {
      name: "Carlos Pedidos",
      email: "pedidos@analiapasteleria.com",
      passwordHash: ordersPasswordHash,
      role: "order_manager",
      isActive: true,
    },
  });

  // Seed Site Settings
  const settingsData = [
    { key: "bakery_name", value: "Analia Pasteleria", group: "general" },
    { key: "chef_name", value: "Analia Guzmán", group: "general" },
    { key: "email", value: "info@analiapasteleria.com", group: "contact" },
    { key: "phone", value: "+54 11 1234-5678", group: "contact" },
    { key: "whatsapp_number", value: "+5491112345678", group: "contact" },
    {
      key: "address",
      value: "Av. Presidente Castillo 1518, San Fernando Valle Catamarca, Catamarca",
      group: "contact",
    },
    { key: "hours", value: "Martes a Sábados: 9:00 hs - 20:00 hs", group: "contact" },
    {
      key: "map_embed_url",
      value:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.667748372512!2d-65.75461988822616!3d-28.459430459499107!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94242f491e1fea8d%3A0x1aafa027b8a8a3af!2sAv.%20Pres.%20Castillo%201520%2C%20K4700%20San%20Fernando%20del%20Valle%20de%20Catamarca%2C%20Catamarca!5e0!3m2!1ses!2sar!4v1796061637660!5m2!1ses!2sar",
      group: "contact",
    },
    { key: "hero_eyebrow", value: "Descubrí nuestra pastelería artesanal", group: "content" },
    { key: "hero_title", value: "Emociones en un bocado. Es una celebración", group: "content" },
    {
      key: "hero_subtitle",
      value:
        "Tortas de autor, cupcakes, tartas y mesas dulces elaboradas con ingredientes 100% naturales para hacer inolvidable cada momento especial.",
      group: "content",
    },
    { key: "about_title", value: "Emociones en un bocado", group: "content" },
    {
      key: "about_text_1",
      value:
        "En Analia Pasteleria, creemos que cada celebración merece un dulce inolvidable. Fundada por la chef pastelera Analía, nuestra cocina combina técnicas clásicas de la pastelería francesa con la calidez de las recetas familiares.",
      group: "content",
    },
    {
      key: "about_text_2",
      value:
        "Trabajamos exclusivamente con materias primas nobles, ingredientes naturales y productos de estación. Respetamos los tiempos lentos de cada proceso artesanal para lograr texturas sutiles, aromas puros y combinaciones equilibradas.",
      group: "content",
    },
    {
      key: "seo_default_title",
      value: "Analia Pasteleria | Pastelería Artesanal & Mesas Dulces",
      group: "seo",
    },
    {
      key: "seo_default_description",
      value:
        "Tortas de autor, cupcakes, tartas y mesas dulces artesanales en Catamarca. Pedidos online y eventos especiales.",
      group: "seo",
    },
  ];

  for (const s of settingsData) {
    await prisma.siteSetting.create({ data: s });
  }

  // Seed Promotion Banners
  await prisma.promotionBanner.createMany({
    data: [
      {
        title: "Mesas Dulces para Eventos & Bodas",
        subtitle: "Reservá tu fecha con 15% de descuento en señas anticipadas durante este mes.",
        imageUrl:
          "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=1200&q=80",
        linkUrl: "/#contact",
        buttonText: "Consultar Disponibilidad",
        isActive: true,
        sortOrder: 1,
      },
      {
        title: "Nuevas Tartas de Estación",
        subtitle: "Probá nuestro Lemon Pie Merengado y Tarta de Frutos Rojos recién horneados.",
        imageUrl:
          "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=1200&q=80",
        linkUrl: "/shop",
        buttonText: "Ir a la Tienda",
        isActive: true,
        sortOrder: 2,
      },
    ],
  });

  // Seed Sample Articles
  await prisma.article.create({
    data: {
      title: "Secretos de nuestra Torta Red Velvet artesanal",
      slug: "secretos-torta-red-velvet-artesanal",
      excerpt: "Descubrí por qué nuestra Red Velvet tiene esa textura aterciopelada única.",
      content:
        "<h2>Ingredientes reales y cocción lenta</h2><p>En <strong>Analia Pasteleria</strong> seleccionamos cacao amargo puro y manteca de primera calidad para lograr un bizcochuelo húmedo y equilibrado.</p><ul><li>Sin premezclas industriales</li><li>Queso crema artesanal</li><li>Vainilla natural</li></ul>",
      status: "published",
      category: "Recetas & Secretos",
      tags: JSON.stringify(["red velvet", "tortas", "artesanal"]),
      featuredImage:
        "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=800&q=80",
      seoTitle: "Secretos de la Torta Red Velvet Artesanal | Analia Pasteleria",
      seoDescription: "Conocé los ingredientes naturales detrás de nuestra torta Red Velvet clásica.",
      seoKeywords: "red velvet, torta artesanal, pasteleria",
      authorId: adminUser.id,
      publishedAt: new Date(),
    },
  });

  await prisma.article.create({
    data: {
      title: "Propuesta Especial: Mesas Dulces de Temporada para Eventos",
      slug: "propuesta-mesas-dulces-temporada-eventos",
      excerpt: "Descubrí nuestras nuevas combinaciones de tartas frutales, macarons y mini tortas pensadas para celebraciones inolvidables.",
      content:
        "<h2>Propuestas personalizadas para cada celebración</h2><p>Diseñamos mesas dulces a medida combinando ingredientes de estación, texturas suaves y una presentación delicada para bodas, cumpleaños y eventos corporativos.</p><ul><li>Selección de 5 variedades de bocados artesanales</li><li>Torta principal personalizada</li><li>Asesoramiento integral de porciones y montaje</li></ul>",
      status: "published",
      category: "Propuestas",
      tags: JSON.stringify(["propuestas", "mesa dulce", "eventos"]),
      featuredImage:
        "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=800&q=80",
      seoTitle: "Mesas Dulces de Temporada | Analia Pasteleria",
      seoDescription: "Conocé nuestras propuestas de mesas dulces personalizadas para eventos y celebraciones.",
      seoKeywords: "mesas dulces, propuestas, pasteleria eventos",
      authorId: adminUser.id,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.article.create({
    data: {
      title: "Taller Abierto de Decoración de Cupcakes en Buttercream",
      slug: "taller-abierto-decoracion-cupcakes-buttercream",
      excerpt: "Sumate a nuestra próxima actividad presencial para aprender técnicas de manga, boquillas y colorimetría pastel.",
      content:
        "<h2>Una tarde dulce para aprender y disfrutar</h2><p>Te invitamos a compartir una jornada práctica en nuestro taller junto a la chef Analía. Incluye todos los materiales, recetario impreso y degustación de té y pastelería.</p><p>Los cupos son limitados para garantizar atención personalizada.</p>",
      status: "published",
      category: "Actividades",
      tags: JSON.stringify(["talleres", "actividades", "cupcakes"]),
      featuredImage:
        "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=800&q=80",
      seoTitle: "Taller de Decoración de Cupcakes | Analia Pasteleria",
      seoDescription: "Inscribite al taller presencial de decoración de cupcakes en buttercream de Analia Pasteleria.",
      seoKeywords: "taller pasteleria, actividades, cupcakes buttercream",
      authorId: adminUser.id,
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.article.create({
    data: {
      title: "Cómo elegir la mesa dulce ideal para tu boda",
      slug: "como-elegir-mesa-dulce-ideal-boda",
      excerpt: "Guía práctica para calcular porciones y combinar sabores en tu evento.",
      content:
        "<h2>Planificación de mesas dulces</h2><p>Recomendamos calcular entre 3 y 4 bocados dulces por invitado, combinando tartas frutales, cupcakes y mini postres.</p>",
      status: "draft",
      category: "Eventos",
      tags: JSON.stringify(["bodas", "mesa dulce", "eventos"]),
      featuredImage:
        "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=800&q=80",
      seoTitle: "Cómo elegir mesa dulce para bodas",
      seoDescription: "Consejos de Analia Pasteleria para armar la mesa dulce de tu casamiento.",
      seoKeywords: "mesa dulce, bodas, eventos",
      authorId: adminUser.id,
    },
  });

  // Seed Sample Contact Messages
  await prisma.contactMessage.createMany({
    data: [
      {
        name: "María Laura Pérez",
        email: "mlaura@example.com",
        phone: "+54 383 455-1234",
        eventType: "Torta de Bodas",
        message: "Hola Analía! Nos casamos en octubre y queríamos consultar por una torta de 3 pisos para 120 personas.",
        status: "unread",
      },
      {
        name: "Julián Sosa",
        email: "julian.sosa@example.com",
        phone: "+54 383 499-8765",
        eventType: "Mesa Dulce / Evento",
        message: "Quisiera presupuesto para mesa dulce de cumpleaños de 15 años, aprox 60 invitados.",
        status: "responded",
        adminNotes: "Enviado presupuesto por WhatsApp el lunes.",
      },
    ],
  });

  // Seed Sample Orders for Analytics & Order Panel
  const allProducts = await prisma.product.findMany();
  if (allProducts.length >= 3) {
    const now = new Date();
    const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

    await prisma.order.create({
      data: {
        firstName: "Camila",
        lastName: "Herrera",
        address: "Av. Güemes 450",
        phone: "+54 383 411-2233",
        email: "camila@example.com",
        deliveryMethod: "pickup",
        total: allProducts[0].price + allProducts[1].price,
        status: "pending",
        createdAt: daysAgo(0),
        items: {
          create: [
            { productId: allProducts[0].id, quantity: 1, price: allProducts[0].price },
            { productId: allProducts[1].id, quantity: 1, price: allProducts[1].price },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        firstName: "Mateo",
        lastName: "Díaz",
        address: "Sarmiento 820",
        phone: "+54 383 422-3344",
        email: "mateo@example.com",
        deliveryMethod: "shipping",
        total: allProducts[2].price * 2,
        status: "in_preparation",
        createdAt: daysAgo(2),
        items: {
          create: [{ productId: allProducts[2].id, quantity: 2, price: allProducts[2].price }],
        },
      },
    });

    await prisma.order.create({
      data: {
        firstName: "Luciana",
        lastName: "Vega",
        address: "Retiro en local",
        phone: "+54 383 433-4455",
        email: "luciana@example.com",
        deliveryMethod: "pickup",
        total: allProducts[0].price * 2,
        status: "delivered",
        createdAt: daysAgo(15),
        items: {
          create: [{ productId: allProducts[0].id, quantity: 2, price: allProducts[0].price }],
        },
      },
    });
  }

  // Seed Initial Activity Log
  await prisma.activityLog.create({
    data: {
      userId: adminUser.id,
      userName: adminUser.name,
      action: "create",
      entity: "settings",
      details: "Configuración inicial del sistema cargada",
    },
  });

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
