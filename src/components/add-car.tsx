'use client';

import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { canOrder, type Car } from '@/lib/catalog';
import { addCar, type RootState } from '@/store/store';
import { useStorefrontUI } from './storefront-ui';

export function AddCar({ car }: { car: Pick<Car, 'id' | 'name' | 'priceRub' | 'priceEstimateRub' | 'status'> }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const inCart = useSelector((state: RootState) => state.cart.ids.includes(car.id));
  const { openContact } = useStorefrontUI();
  const orderable = canOrder(car);

  return (
    <div className="purchase-actions">
      <button type="button" className="primary buy" onClick={() => {
        if (!inCart) dispatch(addCar(car.id));
        if (inCart || orderable) router.push('/cart');
      }}>
        {inCart ? 'В корзине' : orderable ? 'Купить' : 'В корзину'}
      </button>
      {!orderable && (
        <button type="button" className="secondary ask-price" onClick={() => openContact(car.name)}>
          {car.priceRub > 0 ? 'Уточнить наличие' : car.priceEstimateRub ? 'Уточнить цену' : 'Узнать цену'}
        </button>
      )}
    </div>
  );
}
