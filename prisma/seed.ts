import { PrismaClient } from '@prisma/client';
import { catalogSlots } from '../src/lib/catalog';
import { catalogMedia, verifyCatalog } from './catalog-data';

const prisma = new PrismaClient();

async function seed() {
  const catalog = await verifyCatalog();

  await prisma.$transaction(async tx => {
    for (const { slug, photos, videos, ...entry } of catalog) {
      const existing = await tx.product.findUnique({ where: { slug }, select: { id: true } });
      if (existing) continue;

      const slot = catalogSlots.find(item => item.slug === slug);
      const old = slot && await tx.product.findFirst({
        where: { slug: slot.oldSlug, name: slot.oldName, category: 'CAR' },
        select: { id: true },
      });
      const data = {
        ...entry,
        slug,
        priceRub: 0,
        status: 'UNAVAILABLE' as const,
        published: true,
      };
      const media = catalogMedia({ photos, videos });

      if (old) {
        await tx.product.update({ where: { id: old.id }, data });
        await tx.productMedia.deleteMany({ where: { productId: old.id, type: { in: ['IMAGE', 'VIDEO'] } } });
        await tx.productMedia.createMany({ data: media.map(item => ({ ...item, productId: old.id })) });
      } else {
        await tx.product.create({ data: { ...data, media: { create: media } } });
      }
    }
  });
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
