import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { cars, type Car } from './catalog';
import { prisma } from './db';

const publishedCars = {
  slug: { in: cars.map(car => car.slug) },
  category: 'CAR',
  published: true,
} satisfies Prisma.ProductWhereInput;

export function getPublishedProducts(db: Pick<Prisma.TransactionClient, 'product'> = prisma) {
  return db.product.findMany({
    where: publishedCars,
    select: { id: true, slug: true, name: true, priceRub: true, status: true },
  });
}

const specsFormat = z.record(z.string());

export async function getStorefront(): Promise<Car[]> {
  if (!process.env.DATABASE_URL) return cars;

  const products = await prisma.product.findMany({
    where: publishedCars,
    select: {
      slug: true,
      name: true,
      tagline: true,
      description: true,
      status: true,
      priceRub: true,
      priceEstimateRub: true,
      specs: true,
      media: {
        where: { type: { in: ['IMAGE', 'VIDEO'] } },
        orderBy: [{ position: 'asc' }, { id: 'asc' }],
        select: { url: true, type: true },
      },
    },
  });
  const bySlug = new Map(products.map(product => [product.slug, product]));
  return cars.flatMap(car => {
    const product = bySlug.get(car.slug);
    if (!product) return [];

    const photos = product.media.filter(media => media.type === 'IMAGE').map(media => media.url);
    const videos = product.media.filter(media => media.type === 'VIDEO').map(media => media.url);
    const specs = specsFormat.safeParse(product.specs);
    return [{
      ...car,
      name: product.name,
      tagline: product.tagline ?? car.tagline,
      description: product.description,
      status: product.status,
      priceRub: product.priceRub,
      priceEstimateRub: product.priceEstimateRub ?? undefined,
      specs: specs.success ? specs.data : car.specs,
      image: photos[0] ?? car.image,
      gallery: photos.length ? photos : car.gallery,
      videoUrls: product.media.length ? videos : car.videoUrls,
    }];
  });
}

export function demoCheckoutEnabled() {
  return Boolean(process.env.DATABASE_URL && process.env.SPORTCARS_DEMO_CHECKOUT === '1');
}
