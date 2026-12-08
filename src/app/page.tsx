import { Catalog } from '@/components/catalog';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const cars = await getStorefront();

  return <Catalog cars={cars.map(({ id, slug, name, tagline, image, priceRub, priceEstimateRub, status }) => ({
    id, slug, name, tagline, image, priceRub, priceEstimateRub, status,
  }))} />;
}
