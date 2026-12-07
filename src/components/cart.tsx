'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useDispatch, useSelector } from 'react-redux';
import { canOrder, formatRub, type Car } from '@/lib/catalog';
import { removeCar, type RootState } from '@/store/store';
import { CheckoutForm } from './checkout-form';
import { publicMediaUrl } from '@/lib/public-media-url';

export function Cart({ cars, checkoutEnabled }: { cars: Car[]; checkoutEnabled: boolean }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const ids = useSelector((state: RootState) => state.cart.ids);
  const dispatch = useDispatch();
  const items = ids.map(id => ({ id, car: cars.find(car => car.id === id) }));
  const total = items.reduce((sum, { car }) => sum + (car?.priceRub ?? 0), 0);
  const canCheckout = items.every(({ car }) => car && canOrder(car));

  return (
    <div className="cart-page">
      <div className="back-row"><Link href="/">‹ Каталог автомобилей</Link></div>
      <div className="sectionhead">
        <div><div className="eyebrow">Покупка</div><h1>Корзина</h1></div>
        <span className="result-count">{items.length} авто</span>
      </div>
      {items.length === 0 ? (
        <div className="empty">
          <h2>Корзина пуста</h2>
          <Link className="primary" href="/">К автомобилям</Link>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map(({ id, car }) => (
              <article key={id} className={car ? 'cart-item' : 'cart-item cart-item-unavailable'}>
                {car && (
                  <Link href={`/cars/${car.slug}`} className="cart-photo car-media" aria-label={car.name}>
                    <Image src={publicMediaUrl(car.image)} alt="" fill sizes="(max-width: 760px) 40vw, 220px" className="real-photo" />
                  </Link>
                )}
                <div className="cart-info">
                  {car ? <Link href={`/cars/${car.slug}`}><strong>{car.name}</strong></Link> : <strong>Модель снята с публикации</strong>}
                  <p className="price">{car && canOrder(car) ? formatRub(car.priceRub) : 'Недоступна для заказа'}</p>
                  <button className="remove" type="button" onClick={() => dispatch(removeCar(id))}>Удалить</button>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-total">
            {canCheckout && <><span>Итого</span><strong>{formatRub(total)}</strong></>}
            {!canCheckout ? <p>Удалите недоступные модели, чтобы оформить заказ.</p> : checkoutEnabled ? (
              !checkoutOpen && <button className="primary" type="button" onClick={() => setCheckoutOpen(true)}>Оформить заказ</button>
            ) : <p>Оформление временно недоступно.</p>}
          </div>
          {canCheckout && checkoutEnabled && checkoutOpen && (
            <CheckoutForm items={items.flatMap(({ car }) => car ? [{ id: car.id, priceRub: car.priceRub }] : [])} />
          )}
        </>
      )}
    </div>
  );
}
