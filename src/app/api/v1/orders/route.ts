import { NextResponse } from 'next/server';
import { checkoutInput } from '@/lib/checkout';
import { createGuestOrder, orderCookie } from '@/lib/orders';
import { demoCheckoutEnabled } from '@/lib/storefront';

const headers = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  if (!demoCheckoutEnabled()) {
    return NextResponse.json({ error: 'Оформление временно недоступно.' }, { status: 503, headers });
  }

  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return NextResponse.json({ error: 'Требуется JSON.' }, { status: 415, headers });
  }

  const parsed = checkoutInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Проверьте контакты и состав заказа.' }, { status: 400, headers });
  }

  try {
    const order = await createGuestOrder(parsed.data);
    if ('error' in order) {
      const errors = {
        CHECKOUT_CHANGED: 'Данные заказа изменились. Начните оформление заново.',
        ITEM_UNAVAILABLE: 'Модель больше недоступна. Обновите корзину.',
        PRICE_CHANGED: 'Цена изменилась. Обновите корзину и проверьте сумму.',
      };
      return NextResponse.json({ error: errors[order.error], code: order.error }, { status: 409, headers });
    }

    const orderPath = `/orders/${order.orderNumber}`;
    const response = NextResponse.json(
      { data: { number: order.orderNumber, orderPath } },
      { status: order.created ? 201 : 200, headers },
    );
    response.cookies.set(orderCookie(order.orderNumber), parsed.data.accessKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: orderPath,
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Заказ не удалось сохранить. Попробуйте ещё раз.' }, { status: 503, headers });
  }
}
