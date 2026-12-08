import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { catalogContent, catalogSlots, type CatalogContent } from '../src/lib/catalog';

const knownSlugs = new Set(catalogSlots.map(car => car.slug));
const unique = (values: string[]) => new Set(values).size === values.length;

const photoUrl = /^\/cars\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:webp|avif|jpe?g|png)$/;
const videoUrl = /^\/cars\/[a-z0-9-]+\/[a-z0-9_-]+\.(?:mp4|webm)$/;

const catalogFile = z.array(z.object({
  slug: z.string().refine(slug => knownSlugs.has(slug), 'Используйте слуг существующей карточки.'),
  name: z.string().trim().min(1).max(120),
  tagline: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1400),
  priceEstimateRub: z.number().int().positive().max(2_147_483_647).optional(),
  specs: z.record(z.string().trim().min(1), z.string().trim().min(1).max(300)),
  photos: z.array(z.string().regex(photoUrl)).min(1).refine(unique, 'Укажите каждое фото один раз.'),
  videos: z.array(z.string().regex(videoUrl)).refine(unique, 'Укажите каждое видео один раз.').optional(),
}).strict().superRefine(({ slug, photos, videos }, context) => {
  for (const [type, files] of [['photos', photos], ['videos', videos ?? []]] as const) {
    files.forEach((url, index) => {
      if (!url.startsWith(`/cars/${slug}/`)) {
        context.addIssue({ code: 'custom', path: [type, index], message: 'Файл должен лежать в папке своей модели.' });
      }
    });
  }
})).min(1).max(catalogSlots.length).refine(entries => unique(entries.map(entry => entry.slug)), 'Карточки должны быть уникальными.');

export async function verifyCatalog(data: unknown = catalogContent) {
  const catalog = catalogFile.parse(data);
  await Promise.all(catalog.flatMap(({ photos, videos }) => [...photos, ...(videos ?? [])]).map(async url => {
    const file = await stat(join('public', url.slice(1))).catch(() => null);
    if (!file?.isFile()) throw new Error(`Укажите существующий медиафайл: ${url}`);
  }));
  return catalog;
}

export function catalogMedia({ photos, videos }: Pick<CatalogContent, 'photos' | 'videos'>) {
  return [
    ...photos.map((url, position) => ({ type: 'IMAGE', url, position })),
    ...(videos ?? []).map((url, position) => ({ type: 'VIDEO', url, position })),
  ];
}
