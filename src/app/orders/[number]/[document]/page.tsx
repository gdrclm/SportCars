import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatRub } from '@/lib/catalog';
import { formatOrderDate, getGuestOrder } from '@/lib/orders';
import { PrintButton } from '@/components/print-button';

export default async function OrderDocumentPage({ params }: {
  params: Promise<{ number: string; document: string }>;
}) {
  const { number, document } = await params;
  if (document !== 'invoice' && document !== 'contract') notFound();
  const order = await getGuestOrder(number);
  if (!order) notFound();

  return (
    <div className="wrap order-page document-page">
      <div className="document-actions">
        <Link href={`/orders/${number}`}>← К заказу</Link>
        <PrintButton />
      </div>
      {document === 'invoice' ? (
        <article className="document-sheet">
          <h1>Счёт к заказу {number}</h1>
          <p>{formatOrderDate(order.createdAt)} (МСК)</p>
          <p className="demo-notice">Тестовый счёт. Оплата по нему недоступна.</p>
          <p>Покупатель · {order.customerName}</p>
          <table>
            <thead><tr><th>Модель</th><th>Кол-во</th><th>Цена</th><th>Сумма</th></tr></thead>
            <tbody>
              {order.items.map(item => (
                <tr key={item.id}>
                  <td>{item.nameSnapshot}</td>
                  <td>{item.quantity}</td>
                  <td>{formatRub(item.priceSnapshotRub)}</td>
                  <td>{formatRub(item.priceSnapshotRub * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><th scope="row" colSpan={3}>Итого</th><td>{formatRub(order.totalRub)}</td></tr></tfoot>
          </table>
          <p>Реквизиты продавца и налоговые условия подлежат заполнению перед выставлением боевого счёта.</p>
        </article>
      ) : (
        <article className="document-sheet">
          <h1>Черновик договора</h1>
          {order.contractBody.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {order.acknowledgedAt && (
            <>
              <p>Тестовое подтверждение · {formatOrderDate(order.acknowledgedAt)} (МСК)</p>
              <p className="document-digest">SHA-256 · {order.acknowledgedDigest}</p>
            </>
          )}
        </article>
      )}
    </div>
  );
}
