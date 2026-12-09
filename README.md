# WebStore API

Aplicación de tienda en línea desarrollada con Express, TypeScript, Prisma y PostgreSQL. Incluye autenticación, catálogo de productos, carrito de compras y una interfaz web responsive.

## Requisitos

- Node.js 20 o superior
- PostgreSQL

## Configuración

1. Copia `.env.example` como `.env`.
2. Configura `DATABASE_URL` y una clave `JWT_SECRET` de al menos 32 caracteres.
3. Ejecuta:

```bash
npm install
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

La tienda estará disponible en `http://localhost:3000`.

## Endpoints principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
- `GET /api/products/:productId`
- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:itemId`
- `DELETE /api/cart/items/:itemId`

Las rutas del carrito requieren el encabezado `Authorization: Bearer <token>`.

## Pruebas

```bash
npm run build
npm test -- --runInBand
```
