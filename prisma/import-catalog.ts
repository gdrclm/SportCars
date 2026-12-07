import { readFile } from 'node:fs/promises';
import { PrismaClient } from '@prisma/client';
import { catalogMedia, verifyCatalog } from './catalog-data';

const prisma = new PrismaClient();

async function importCatalog(filename: string | undefined) {
  const data = filename ? JSON.parse(await readFile(filename, 'utf8')) : undefined;
  const catalog = await verifyCatalog(data);

  await prisma.$transaction(async tx => {
    for (const { slug, photos, videos, ...content } of catalog) {
      const product = await tx.product.update({
        where: { slug, category: 'CAR' },
        data: content,
        select: { id: true },
      });
      const types = videos === undefined ? ['IMAGE'] : ['IMAGE', 'VIDEO'];
      await tx.productMedia.deleteMany({ where: { productId: product.id, type: { in: types } } });
      await tx.productMedia.createMany({
        data: catalogMedia({ photos, videos }).map(media => ({ ...media, productId: product.id })),
      });
    }
  });

  console.log(`Карточек обновлено: ${catalog.length}. Фото: ${catalog.reduce((sum, entry) => sum + entry.photos.length, 0)}. Видео: ${catalog.reduce((sum, entry) => sum + (entry.videos?.length ?? 0), 0)}.`);
}

importCatalog(process.argv[2]).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
