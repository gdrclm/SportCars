import { CarCard } from '@/components/car-card';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const cars = await getStorefront();

  return (
    <div className="wrap">
      <div className="page-title">
        <span>КАТАЛОГ</span>
        <h1>ГОНОЧНЫЕ АВТОМОБИЛИ</h1>
        <p>Выберите автомобиль для просмотра характеристик.</p>
      </div>
      <section className="car-grid" aria-label="Автомобили">
        {cars.map(car => <CarCard key={car.id} car={car} />)}
      </section>
      {cars.length === 0 && <p>Автомобили пока не опубликованы.</p>}
    </div>
  );
}
