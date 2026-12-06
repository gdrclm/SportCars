import type { Prisma } from '@prisma/client';
import { cars, type Car } from './catalog';
import { prisma } from './db';

const productSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  priceRub: true,
  status: true,
} satisfies Prisma.ProductSelect;

export function getPublishedProducts(db: Pick<Prisma.TransactionClient, 'product'> = prisma) {
  return db.product.findMany({
    where: { slug: { in: cars.map(car => car.slug) }, category: 'CAR', published: true },
    select: productSelect,
  });
}

export async function getStorefront(): Promise<Car[]> {
  if (!process.env.DATABASE_URL) return cars;

  const products = await getPublishedProducts();
  const bySlug = new Map(products.map(product => [product.slug, product]));
  return cars.flatMap(car => {
    const product = bySlug.get(car.slug);
    if (!product) return [];
    return [{
      ...car,
      name: product.name,
      description: product.description,
      status: product.status,
      priceRub: product.priceRub,
    }];
  });
}

export function demoCheckoutEnabled() {
  return Boolean(process.env.DATABASE_URL && process.env.SPORTCARS_DEMO_CHECKOUT === '1');
}
