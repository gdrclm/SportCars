'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useDispatch } from 'react-redux';
import { addCar } from '@/store/store';
import { availabilityLabels, canOrder, type Car } from '@/lib/catalog';

export function CarCard({ car }: { car: Car }) {
  const dispatch = useDispatch();
  const available = canOrder(car);

  return (
    <article className="car-card">
      <Link href={`/cars/${car.slug}`} className="car-card-link">
        <Image src={car.image} alt={car.name} width={760} height={520} sizes="(max-width: 1180px) 50vw, 570px" className="car-photo" />
        <h2>{car.name}</h2>
      </Link>
      {available ? (
        <button className="primary" type="button" onClick={() => dispatch(addCar(car.id))}>
          КУПИТЬ
        </button>
      ) : (
        <p className="card-availability">{car.priceRub > 0 ? availabilityLabels[car.status] : 'Цена уточняется'}</p>
      )}
    </article>
  );
}
