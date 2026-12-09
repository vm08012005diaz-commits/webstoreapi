import { prisma } from "../lib/prisma";

const productSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  stock: true,
  image_url: true,
  category: { select: { id: true, name: true } },
} as const;

function serializeProduct<T extends { price: unknown }>(product: T) {
  return { ...product, price: Number(product.price) };
}

export async function listProducts() {
  const products = await prisma.products.findMany({
    where: { status: "active" },
    select: productSelect,
    orderBy: { name: "asc" },
  });
  return products.map(serializeProduct);
}

export async function findProduct(productId: number) {
  const product = await prisma.products.findFirst({
    where: { id: productId, status: "active" },
    select: productSelect,
  });
  return product ? serializeProduct(product) : null;
}
