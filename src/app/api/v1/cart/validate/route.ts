import { NextResponse } from 'next/server';
import { z } from 'zod';
import { canOrder, type Car } from '@/lib/catalog';
import { getStorefront } from '@/lib/storefront';

const input = z.object({ ids: z.array(z.string()).max(4) });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = input.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid cart' }, { status: 400 });

  const cars = await getStorefront();
  const items: Car[] = [];
  for (const id of new Set(parsed.data.ids)) {
    const car = cars.find(car => car.id === id);
    if (!car || !canOrder(car)) {
      return NextResponse.json({ error: 'Product unavailable' }, { status: 409 });
    }
    items.push(car);
  }

  return NextResponse.json({ data: { items, totalRub: items.reduce((sum, car) => sum + car.priceRub, 0) } });
}
