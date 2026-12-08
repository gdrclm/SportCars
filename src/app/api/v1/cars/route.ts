import { NextResponse } from 'next/server';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cars = await getStorefront();
  return NextResponse.json({
    data: cars.map(({ id, slug, name, tagline, priceRub, priceEstimateRub, status, image }) => ({
      id, slug, name, tagline, priceRub, priceEstimateRub, status, image,
    })),
  });
}
