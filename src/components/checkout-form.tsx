'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { guestKey, orderNumberPattern, paymentMethods } from '@/lib/checkout';
import { removeCar } from '@/store/store';

type Item = { id: string; priceRub: number };
const pendingCheckout = 'sportcars-pending-checkout';

export function CheckoutForm({ items }: { items: Item[] }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const inFlight = useRef(false);
  const fallbackKey = useRef<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [refreshQuote, setRefreshQuote] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const fields = new FormData(event.currentTarget);
    inFlight.current = true;
    setPending(true);
    setError('');
    setRefreshQuote(false);

    try {
      let key = fallbackKey.current ?? crypto.randomUUID();
      try {
        const previous = guestKey.safeParse(sessionStorage.getItem(pendingCheckout));
        if (previous.success) key = previous.data;
        sessionStorage.setItem(pendingCheckout, key);
      } catch {
        // Checkout still works when storage is disabled.
      }
      fallbackKey.current = key;

      const response = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessKey: key,
          items,
          name: fields.get('name'),
          phone: fields.get('phone'),
          email: fields.get('email'),
          paymentMethod: fields.get('paymentMethod'),
          demoConsent: fields.has('demoConsent'),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        if (result.code === 'CHECKOUT_CHANGED') {
          forgetKey();
          setError('Данные изменились после предыдущей отправки. Проверьте их и отправьте заказ ещё раз.');
        } else {
          setError(result.error ?? 'Не удалось сохранить заказ.');
          setRefreshQuote(result.code === 'ITEM_UNAVAILABLE' || result.code === 'PRICE_CHANGED');
        }
        return;
      }

      if (!orderNumberPattern.test(result.data?.number ?? '')) throw new Error('Invalid order number');
      forgetKey();
      items.forEach(item => dispatch(removeCar(item.id)));
      router.push(`/orders/${result.data.number}`);
    } catch {
      setError('Связь прервалась. Отправьте форму ещё раз, чтобы восстановить заказ.');
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function forgetKey() {
    fallbackKey.current = null;
    try {
      sessionStorage.removeItem(pendingCheckout);
    } catch {
      // The in-memory key has already been cleared.
    }
  }

  return (
    <form className="checkout-form" onSubmit={submit}>
      <h2>Гостевой заказ</h2>
      <p className="demo-notice">Используйте тестовое имя и номер. Списание средств и отправка сообщений отключены.</p>
      <fieldset disabled={pending}>
        <legend>Контактные данные</legend>
        <label>Имя<input name="name" autoComplete="off" required minLength={2} maxLength={120} /></label>
        <label>Телефон<input name="phone" type="tel" autoComplete="off" required maxLength={30} placeholder="+7 000 000-00-00" /></label>
        <label>Электронная почта <span className="muted">(необязательно)</span>
          <input name="email" type="email" autoComplete="off" maxLength={254} />
        </label>
      </fieldset>
      <fieldset disabled={pending}>
        <legend>Способ оплаты</legend>
        {Object.entries(paymentMethods).map(([method, label]) => (
          <label key={method} className="check-label">
            <input type="radio" name="paymentMethod" value={method} defaultChecked={method === 'INVOICE'} required />
            {label}
          </label>
        ))}
        <p className="muted">Тестовая оплата доступна после подтверждения договора.</p>
      </fieldset>
      <label className="check-label">
        <input type="checkbox" name="demoConsent" required disabled={pending} />
        Подтверждаю оформление тестового заказа
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      {refreshQuote && <button type="button" className="secondary" onClick={() => router.refresh()}>Обновить корзину</button>}
      <button className="primary" type="submit" disabled={pending}>{pending ? 'Сохраняем…' : 'Создать тестовый заказ'}</button>
    </form>
  );
}
