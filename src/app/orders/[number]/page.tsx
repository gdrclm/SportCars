import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatRub } from '@/lib/catalog';
import { paymentMethods } from '@/lib/checkout';
import { digest, formatOrderDate, getGuestOrder } from '@/lib/orders';
import { demoCheckoutEnabled } from '@/lib/storefront';
import { acknowledgeContract, simulatePayment } from './actions';

export default async function OrderPage({ params, searchParams }: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ confirmation?: string }>;
}) {
  const { number } = await params;
  const order = await getGuestOrder(number);
  if (!order) notFound();
  const { confirmation } = await searchParams;
  const documentDigest = digest(order.contractBody);
  const acknowledged = order.acknowledgedAt && order.acknowledgedDigest === documentDigest;

  return (
    <div className="wrap order-page">
      <p className="eyebrow">Демонстрационный заказ</p>
      <h1>Заказ {number}</h1>
      <p>Заказ сохранён · {formatOrderDate(order.createdAt)} (МСК)</p>
      <section className="order-section">
        <h2>Состав заказа</h2>
        <ul className="order-lines">
          {order.items.map(item => (
            <li key={item.id}><span>{item.nameSnapshot}</span><strong>{formatRub(item.priceSnapshotRub * item.quantity)}</strong></li>
          ))}
        </ul>
        <p><strong>Итого {formatRub(order.totalRub)}</strong></p>
      </section>
      <section className="order-section" id="contract">
        <h2>Договор и гарантии</h2>
        <p>Черновик описывает состав заказа и содержит раздел для согласования гарантийных условий.</p>
        <Link className="secondary" href={`/orders/${number}/contract`}>Открыть черновик договора</Link>
        {order.acknowledgedAt ? (
          <p role="status">Тестовое подтверждение сохранено · {formatOrderDate(order.acknowledgedAt)} (МСК).</p>
        ) : (
          <form className="checkout-form" action={acknowledgeContract.bind(null, number)}>
            <input type="hidden" name="documentDigest" value={documentDigest} />
            <label>Имя из заказа<input name="name" required maxLength={120} /></label>
            <label className="check-label">
              <input name="confirm" type="checkbox" required />
              Я ознакомился с черновиком и подтверждаю это в тестовом режиме
            </label>
            {confirmation && (
              <p className="form-error" role="alert">
                {confirmation === 'changed' ? 'Черновик обновился. Откройте его ещё раз.' : 'Введите имя из заказа и отметьте подтверждение.'}
              </p>
            )}
            <button type="submit" className="primary">Подтвердить в тестовом режиме</button>
          </form>
        )}
      </section>
      <section className="order-section" id="payment">
        <h2>Оплата</h2>
        <p>{paymentMethods[order.paymentMethod]}</p>
        <Link className="secondary" href={`/orders/${number}/invoice`}>Открыть тестовый счёт</Link>
        {order.demoPaidAt ? (
          <p role="status">Тестовая оплата сохранена · {formatOrderDate(order.demoPaidAt)} (МСК).</p>
        ) : demoCheckoutEnabled() && (
          acknowledged ? (
            <form className="checkout-form" action={simulatePayment.bind(null, number)}>
              <p className="demo-notice">Проверка оформления без списания средств.</p>
              <button type="submit" className="primary">Провести тестовую оплату</button>
            </form>
          ) : <p>Подтвердите ознакомление с договором, чтобы перейти к тестовой оплате.</p>
        )}
      </section>
      <p className="muted">Документы доступны в этом браузере в течение 30 дней.</p>
      <Link href="/">Вернуться в каталог</Link>
    </div>
  );
}
