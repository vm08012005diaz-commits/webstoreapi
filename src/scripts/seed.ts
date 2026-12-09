import { prisma } from "../lib/prisma";

async function seed() {
  const category = await prisma.categories.upsert({
    where: { name: "Tecnología" },
    update: { status: "active" },
    create: {
      name: "Tecnología",
      description: "Accesorios y artículos tecnológicos",
      status: "active",
    },
  });

  const products = [
    {
      name: "Audífonos inalámbricos",
      description: "Sonido estéreo y estuche de carga.",
      price: 899,
      stock: 20,
    },
    {
      name: "Teclado compacto",
      description: "Teclado cómodo para estudio y trabajo.",
      price: 725,
      stock: 14,
    },
    {
      name: "Mouse óptico",
      description: "Diseño ergonómico y conexión USB.",
      price: 350,
      stock: 30,
    },
  ];

  for (const product of products) {
    const existing = await prisma.products.findFirst({
      where: { name: product.name },
      select: { id: true },
    });

    if (existing) {
      await prisma.products.update({
        where: { id: existing.id },
        data: { ...product, category_id: category.id, status: "active" },
      });
    } else {
      await prisma.products.create({
        data: { ...product, category_id: category.id, status: "active" },
      });
    }
  }
}

seed()
  .then(() => console.log("Base de datos preparada correctamente"))
  .finally(() => prisma.$disconnect());
