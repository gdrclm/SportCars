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

  if (!canOrder(car)) {
    return (
      <button type="button" className="primary buy" onClick={() => openContact(car.name)}>
        {car.priceRub > 0 ? 'Уточнить наличие' : car.priceEstimateRub ? 'Уточнить цену' : 'Узнать цену'}
      </button>
    );
  }

  return (
    <button type="button" className="primary buy" onClick={() => {
      if (!inCart) dispatch(addCar(car.id));
      router.push('/cart');
    }}>
      {inCart ? 'В корзине' : 'Купить'}
    </button>
  );
}
