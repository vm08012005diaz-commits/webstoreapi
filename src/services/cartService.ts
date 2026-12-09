import { AppError } from "../errors/AppError";
import { prisma } from "../lib/prisma";
import type { AddCartItemInput } from "../validators/storeSchemas";

const cartInclude = {
  items: {
    orderBy: { id: "asc" as const },
    include: {
      product: {
        select: { id: true, name: true, price: true, stock: true, image_url: true },
      },
    },
  },
};

async function findOrCreateCart(userId: number) {
  const current = await prisma.carts.findFirst({
    where: { user_id: userId, status: "active" },
    orderBy: { id: "desc" },
  });
  return current ?? prisma.carts.create({ data: { user_id: userId } });
}

async function loadCart(userId: number) {
  const cart = await findOrCreateCart(userId);
  return prisma.carts.findUniqueOrThrow({ where: { id: cart.id }, include: cartInclude });
}

function serializeCart(cart: Awaited<ReturnType<typeof loadCart>>) {
  const items = cart.items.map((item) => {
    const price = Number(item.product.price);
    return {
      id: item.id,
      quantity: item.quantity,
      subtotal: price * item.quantity,
      product: {
        id: item.product.id,
        name: item.product.name,
        price,
        stock: item.product.stock,
        image: item.product.image_url,
      },
    };
  });
  return {
    id: cart.id,
    status: cart.status,
    items,
    total: items.reduce((total, item) => total + item.subtotal, 0),
  };
}

export async function getCart(userId: number) {
  return serializeCart(await loadCart(userId));
}

export async function addCartItem(userId: number, input: AddCartItemInput) {
  const [cart, product] = await Promise.all([
    findOrCreateCart(userId),
    prisma.products.findFirst({ where: { id: input.productId, status: "active" } }),
  ]);
  if (!product) throw new AppError("Producto no encontrado", 404, "PRODUCT_NOT_FOUND");

  const current = await prisma.cart_items.findUnique({
    where: { cart_id_product_id: { cart_id: cart.id, product_id: product.id } },
  });
  const quantity = (current?.quantity ?? 0) + input.quantity;
  if (quantity > product.stock) {
    throw new AppError("No hay suficiente producto disponible", 409, "INSUFFICIENT_STOCK");
  }

  await prisma.cart_items.upsert({
    where: { cart_id_product_id: { cart_id: cart.id, product_id: product.id } },
    update: { quantity },
    create: { cart_id: cart.id, product_id: product.id, quantity: input.quantity },
  });
  return getCart(userId);
}

export async function updateCartItem(userId: number, itemId: number, quantity: number) {
  const item = await prisma.cart_items.findFirst({
    where: { id: itemId, cart: { user_id: userId, status: "active" } },
    include: { product: { select: { stock: true } } },
  });
  if (!item) throw new AppError("Producto no encontrado en el carrito", 404, "CART_ITEM_NOT_FOUND");
  if (quantity > item.product.stock) {
    throw new AppError("No hay suficiente producto disponible", 409, "INSUFFICIENT_STOCK");
  }
  await prisma.cart_items.update({ where: { id: itemId }, data: { quantity } });
  return getCart(userId);
}

export async function removeCartItem(userId: number, itemId: number) {
  const item = await prisma.cart_items.findFirst({
    where: { id: itemId, cart: { user_id: userId, status: "active" } },
  });
  if (!item) throw new AppError("Producto no encontrado en el carrito", 404, "CART_ITEM_NOT_FOUND");
  await prisma.cart_items.delete({ where: { id: itemId } });
  return getCart(userId);
}
