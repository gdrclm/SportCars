'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useDispatch, useSelector } from 'react-redux';
import { canOrder, formatRub, type Car } from '@/lib/catalog';
import { removeCar, type RootState } from '@/store/store';
import { CheckoutForm } from './checkout-form';

export function Cart({ cars, checkoutEnabled }: { cars: Car[]; checkoutEnabled: boolean }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const ids = useSelector((state: RootState) => state.cart.ids);
  const dispatch = useDispatch();
  const items = ids.map(id => ({ id, car: cars.find(car => car.id === id) }));
  const total = items.reduce((sum, { car }) => sum + (car?.priceRub ?? 0), 0);
  const canCheckout = items.every(({ car }) => car && canOrder(car));

  return (
    <div className="wrap cart-page">
      <h1>Корзина</h1>
      {items.length === 0 ? (
        <>
          <p>Корзина пуста.</p>
          <Link className="primary link-button" href="/">В каталог</Link>
        </>
      ) : (
        <>
          <div className="cart-list">
            {items.map(({ id, car }) => (
              <article key={id} className="cart-item">
                {car && <Image src={car.image} alt="" width={180} height={130} />}
                <div>
                  {car ? <Link href={`/cars/${car.slug}`}>{car.name}</Link> : <strong>Модель снята с публикации</strong>}
                  <p>{car && canOrder(car) ? formatRub(car.priceRub) : 'Недоступна для заказа'}</p>
                  <button className="text-button" type="button" onClick={() => dispatch(removeCar(id))}>
                    Удалить
                  </button>
                </div>
              </article>
            ))}
          </div>
          {canCheckout && <h2>Итого {formatRub(total)}</h2>}
          {!canCheckout ? <p>Удалите недоступные модели, чтобы оформить заказ.</p> : checkoutEnabled ? (
            checkoutOpen
              ? <CheckoutForm items={items.flatMap(({ car }) => car ? [{ id: car.id, priceRub: car.priceRub }] : [])} />
              : <button className="primary" type="button" onClick={() => setCheckoutOpen(true)}>Оформить заказ</button>
          ) : <p>Оформление временно недоступно.</p>}
        </>
      )}
    </div>
  );
}
