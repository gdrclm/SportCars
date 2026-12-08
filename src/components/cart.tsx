'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useDispatch, useSelector } from 'react-redux';
import { canOrder, formatRub, getDisplayPrice, type Car } from '@/lib/catalog';
import { removeCar, type RootState } from '@/store/store';
import { CheckoutForm } from './checkout-form';
import { useStorefrontUI } from './storefront-ui';
import { publicMediaUrl } from '@/lib/public-media-url';

export function Cart({ cars, checkoutEnabled }: { cars: Car[]; checkoutEnabled: boolean }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const ids = useSelector((state: RootState) => state.cart.ids);
  const dispatch = useDispatch();
  const { openOrderRequest } = useStorefrontUI();
  const items = ids.map(id => ({ id, car: cars.find(car => car.id === id) }));
  const selected = items.flatMap(({ car }) => car ? [car] : []);
  const canCheckout = selected.length === ids.length && selected.every(canOrder);
  const total = selected.reduce((sum, car) => sum + car.priceRub, 0);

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
                  {car && <CartPrice car={car} />}
                  <button className="remove" type="button" onClick={() => dispatch(removeCar(id))}>Удалить</button>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-total">
            {canCheckout && <><span>Итого</span><strong>{formatRub(total)}</strong></>}
            {canCheckout && checkoutEnabled ? (
              !checkoutOpen && <button className="primary" type="button" onClick={() => setCheckoutOpen(true)}>Оформить заказ</button>
            ) : selected.length > 0 && (
              <>
                <p>Уточните у продавца наличие, итоговую стоимость и условия покупки.</p>
                <button className="primary" type="button" onClick={() => openOrderRequest(selected.map(car => car.name))}>Подготовить заявку</button>
              </>
            )}
          </div>
          {canCheckout && checkoutEnabled && checkoutOpen && (
            <CheckoutForm items={selected.map(({ id, priceRub }) => ({ id, priceRub }))} />
          )}
        </>
      )}
    </div>
  );
}

function CartPrice({ car }: { car: Car }) {
  if (canOrder(car)) return <p className="price">{formatRub(car.priceRub)}</p>;
  const estimate = getDisplayPrice(car);
  return (
    <p className="price">
      {estimate > 0 ? <><span className="price-label">Ориентировочная цена</span>{formatRub(estimate)}</> : 'Цена по запросу'}
    </p>
  );
}
