# Analia Pasteleria

Sitio web y tienda online artesanal para **Analia Pasteleria**, desarrollado con React + TypeScript + Tailwind CSS + shadcn/ui + ScrollReveal en el frontend y Node.js + Fastify + Prisma + SQLite en el backend.

## Application Overview

Analia Pasteleria is an artisanal bakery storefront and online ordering web application with a React + TypeScript frontend and a Fastify + Prisma + SQLite API . Customers browse promotional banners and categorized galleries on the home page, filter and search products in the online shop, manage quantities in the slide-over cart, initiate orders, and administrators manage catalog, orders, and analytics under `/admin`.

## Estructura del Proyecto

- `client/` — Aplicación React (Create React App + CRACO + Tailwind CSS + TypeScript)
- `server/` — API REST con Fastify + Prisma ORM + SQLite
- `videos/` — Video original del Hero (`pasteleriaAnalia.mp4`)

## Cómo Ejecutar en Desarrollo

### 1. Backend (`server/`)

```bash
cd server
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

La API correrá en `http://localhost:4000`.

### 2. Frontend (`client/`)

```bash
cd client
npm install
npm start
```

La aplicación web abrirá en `http://localhost:3000`.

## Personalización de Datos

- Imágenes, dirección, teléfono, WhatsApp y email de ejemplo se encuentran centralizados en `client/src/data/placeholders.ts` y `server/src/routes/orders.ts`.

## Pruebas End-to-End (Playwright)

Desde la raíz del proyecto:

```bash
npm install
npm run test:e2e
```

El plan de escenarios se encuentra en `specs/pasteleria-e2e.plan.md` y la suite automatizada en `tests/`.
