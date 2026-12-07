import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { cars } from '../src/lib/catalog';

const knownSlugs = new Set(cars.map(car => car.slug));
const unique = (values: string[]) => new Set(values).size === values.length;

const catalogFile = z.array(z.object({
  slug: z.string().refine(slug => knownSlugs.has(slug), 'Используйте слуг существующей карточки.'),
  name: z.string().trim().min(1).max(120),
  tagline: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1400),
  specs: z.record(z.string().trim().min(1), z.string().trim().min(1).max(300)),
  photos: z.array(z.string().regex(/^\/cars\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:webp|avif|jpe?g|png)$/))
    .min(1).refine(unique, 'Укажите каждое фото один раз.'),
}).strict().superRefine(({ slug, photos }, context) => {
  photos.forEach((url, index) => {
    if (!url.startsWith(`/cars/${slug}/`)) {
      context.addIssue({ code: 'custom', path: ['photos', index], message: 'Фото должно лежать в папке своей модели.' });
    }
  });
})).min(1).max(cars.length).refine(entries => unique(entries.map(entry => entry.slug)), 'Карточки должны быть уникальными.');

const prisma = new PrismaClient();

async function importCatalog(filename: string | undefined) {
  if (!filename) throw new Error('Укажите путь к JSON-файлу каталога.');
  const catalog = catalogFile.parse(JSON.parse(await readFile(filename, 'utf8')));
  for (const { photos } of catalog) {
    for (const url of photos) {
      const file = await stat(join('public', url.slice(1)));
      if (!file.isFile()) throw new Error(`Укажите файл изображения: ${url}`);
    }
  }

  await prisma.$transaction(async tx => {
    for (const { slug, photos, ...content } of catalog) {
      const product = await tx.product.update({
        where: { slug, category: 'CAR' },
        data: content,
        select: { id: true },
      });
      await tx.productMedia.deleteMany({ where: { productId: product.id, type: 'IMAGE' } });
      await tx.productMedia.createMany({
        data: photos.map((url, position) => ({ productId: product.id, type: 'IMAGE', url, position })),
      });
    }
  });

  console.log(`Карточек обновлено: ${catalog.length}. Фото: ${catalog.reduce((sum, entry) => sum + entry.photos.length, 0)}.`);
}

importCatalog(process.argv[2]).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
