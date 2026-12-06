import { NextResponse } from 'next/server';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const car = (await getStorefront()).find(car => car.slug === slug);
  return car ? NextResponse.json({ data: car }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
}
