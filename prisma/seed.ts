import { PrismaClient } from '@prisma/client';
import { cars } from '../src/lib/catalog';

const prisma = new PrismaClient();

async function seed() {
  for (const { slug, name, description, priceRub, status } of cars) {
    await prisma.product.upsert({
      where: { slug },
      create: { slug, name, description, priceRub, status, published: true },
      update: {},
    });
  }
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
