import content from './catalog-content.json';

export type Car = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  priceRub: number;
  priceEstimateRub?: number;
  status: 'IN_STOCK' | 'PREORDER' | 'RESERVED' | 'UNAVAILABLE';
  image: string;
  gallery: string[];
  videoUrls: string[];
  specs: Record<string, string>;
  description: string;
};

export type CatalogContent = Pick<Car, 'slug' | 'name' | 'tagline' | 'description' | 'specs' | 'priceEstimateRub'> & {
  photos: string[];
  videos?: string[];
};

export const catalogContent: CatalogContent[] = content.map(({ specs, ...entry }) => ({
  ...entry,
  specs: Object.fromEntries(
    Object.entries(specs).filter((pair): pair is [string, string] => typeof pair[1] === 'string'),
  ),
}));
export const catalogSlots = [
  { id: 'car-01', slug: 'ghost-rabbit-gr1', oldSlug: 'gt-cup-r', oldName: 'GT CUP R' },
  { id: 'car-02', slug: 'ghost-rabbit-gr2-pro', oldSlug: 'track-s', oldName: 'TRACK S' },
  { id: 'car-03', slug: 'cinemover-master', oldSlug: 'prototype-x', oldName: 'PROTOTYPE X' },
];

export const cars: Car[] = catalogSlots.map(({ id, slug }) => {
  const content = catalogContent.find(item => item.slug === slug);
  if (!content) throw new Error(`Отсутствуют материалы модели ${slug}`);
  const { photos, videos = [], ...entry } = content;
  return { ...entry, id, priceRub: 0, status: 'UNAVAILABLE', image: photos[0], gallery: photos, videoUrls: videos };
});

export function resolveCarSlug(slug: string): string {
  return catalogSlots.find(slot => slot.oldSlug === slug)?.slug ?? slug;
}

export const formatRub = (value: number) => new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
}).format(value);

export function getDisplayPrice(car: Pick<Car, 'priceRub' | 'priceEstimateRub'>) {
  return car.priceRub > 0 ? car.priceRub : car.priceEstimateRub ?? 0;
}

export const availabilityLabels: Record<Car['status'], string> = {
  IN_STOCK: 'В наличии',
  PREORDER: 'Под заказ',
  RESERVED: 'Зарезервирован',
  UNAVAILABLE: 'Недоступен',
};

export function canOrder(car: Pick<Car, 'status' | 'priceRub'>) {
  return (car.status === 'IN_STOCK' || car.status === 'PREORDER') && car.priceRub > 0;
}
