import Link from 'next/link';
import Image from 'next/image';
import { AddCar } from './add-car';
import type { Car } from '@/lib/catalog';
import { publicMediaUrl } from '@/lib/public-media-url';

export type CatalogCar = Pick<Car, 'id' | 'slug' | 'name' | 'tagline' | 'image' | 'status' | 'priceRub'>;

export function CarCard({ car, priority }: { car: CatalogCar; priority?: boolean }) {
  return (
    <article className="car-card simple-card">
      <Link href={`/cars/${car.slug}`} className="car-link">
        <div className="car-media">
          <Image
            src={publicMediaUrl(car.image)}
            alt=""
            fill
            sizes="(max-width: 760px) 50vw, (max-width: 1400px) 42vw, 540px"
            className="real-photo"
            priority={priority}
          />
        </div>
        <h2>{car.name}</h2>
      </Link>
      <div className="card-action"><AddCar car={car} /></div>
    </article>
  );
}
