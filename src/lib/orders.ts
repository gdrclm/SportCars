import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { cookies } from 'next/headers';
import type { z } from 'zod';
import { canOrder, cars, formatRub } from './catalog';
import { guestKey, orderNumberPattern, type checkoutInput } from './checkout';
import { prisma } from './db';
import { getPublishedProducts } from './storefront';

type Checkout = z.infer<typeof checkoutInput>;
type CheckoutResult =
  | { orderNumber: string; created: boolean }
  | { error: 'CHECKOUT_CHANGED' | 'ITEM_UNAVAILABLE' | 'PRICE_CHANGED' };

export function digest(value: string) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

export function orderCookie(number: string) {
  return `sportcars_${number}`;
}

export function formatOrderDate(date: Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Moscow',
  }).format(date);
}

function contractDraft(
  number: string,
  createdAt: Date,
  buyer: string,
  items: { name: string; priceRub: number }[],
) {
  const total = items.reduce((sum, item) => sum + item.priceRub, 0);
  return [
    'Демонстрационный черновик договора купли-продажи',
    `Заказ ${number} · ${formatOrderDate(createdAt)} (МСК)`,
    '1. Стороны',
    `Покупатель: ${buyer}. Данные продавца подлежат заполнению.`,
    '2. Предмет и стоимость',
    ...items.map(item => `${item.name} — 1 шт. · ${formatRub(item.priceRub)}`),
    `Итого: ${formatRub(total)}. Цены демонстрационные.`,
    '3. Оплата и передача',
    'Сроки, способ расчёта, порядок передачи и данные автомобиля согласовываются сторонами в итоговом договоре.',
    '4. Гарантия',
    'Для итогового договора требуется указать гаранта, срок и начало гарантии, покрытие, исключения и порядок обращения.',
    '5. Подписание',
    'Тестовое подтверждение фиксирует ознакомление с этой версией черновика. Для заключения договора требуется утверждённый текст и электронная подпись сторон.',
  ].join('\n\n');
}

export async function createGuestOrder({ accessKey, items, ...buyer }: Checkout): Promise<CheckoutResult> {
  const sortedItems = [...items].sort((a, b) => a.id.localeCompare(b.id));
  const accessKeyHash = digest(accessKey);
  const requestHash = digest(JSON.stringify({ items: sortedItems, ...buyer }));

  const existingOrder = async () => {
    const checkout = await prisma.guestCheckout.findUnique({
      where: { accessKeyHash },
      select: { requestHash: true, order: { select: { orderNumber: true } } },
    });
    if (!checkout) return null;
    return checkout.requestHash === requestHash
      ? { orderNumber: checkout.order.orderNumber, created: false as const }
      : { error: 'CHECKOUT_CHANGED' as const };
  };

  const previous = await existingOrder();
  if (previous) return previous;

  try {
    return await prisma.$transaction(async tx => {
      const products = await getPublishedProducts(tx);
      const byId = new Map(cars.map(car => [car.id, products.find(product => product.slug === car.slug)]));
      const selected = sortedItems.map(item => ({ item, product: byId.get(item.id) }));
      const snapshots = [];

      for (const { item, product } of selected) {
        if (!product || !canOrder(product)) return { error: 'ITEM_UNAVAILABLE' as const };
        if (item.priceRub !== product.priceRub) return { error: 'PRICE_CHANGED' as const };
        snapshots.push({ productId: product.id, name: product.name, priceRub: product.priceRub });
      }

      const orderNumber = `SC-${randomBytes(8).toString('hex').toUpperCase()}`;
      const createdAt = new Date();
      await tx.order.create({
        data: {
          orderNumber,
          createdAt,
          customerName: buyer.name,
          customerPhone: buyer.phone,
          customerEmail: buyer.email || null,
          items: {
            create: snapshots.map(item => ({
              productId: item.productId,
              nameSnapshot: item.name,
              priceSnapshotRub: item.priceRub,
            })),
          },
          guestCheckout: {
            create: {
              accessKeyHash,
              requestHash,
              paymentMethod: buyer.paymentMethod,
              contractBody: contractDraft(orderNumber, createdAt, buyer.name, snapshots),
            },
          },
        },
      });

      return { orderNumber, created: true as const };
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const previous = await existingOrder();
      if (previous) return previous;
    }
    throw error;
  }
}

export async function getGuestOrder(number: string) {
  if (!orderNumberPattern.test(number) || !process.env.DATABASE_URL) return null;
  const jar = await cookies();
  const key = guestKey.safeParse(jar.get(orderCookie(number))?.value);
  if (!key.success) return null;

  const checkout = await prisma.guestCheckout.findUnique({
    where: { accessKeyHash: digest(key.data), order: { orderNumber: number } },
    include: { order: { include: { items: { orderBy: { id: 'asc' } } } } },
  });

  if (!checkout) return null;
  return {
    ...checkout.order,
    paymentMethod: checkout.paymentMethod,
    contractBody: checkout.contractBody,
    acknowledgedAt: checkout.acknowledgedAt,
    acknowledgedDigest: checkout.acknowledgedDigest,
    demoPaidAt: checkout.demoPaidAt,
    totalRub: checkout.order.items.reduce((sum, item) => sum + item.priceSnapshotRub * item.quantity, 0),
  };
}
