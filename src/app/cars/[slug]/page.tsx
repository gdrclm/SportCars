import { notFound } from 'next/navigation';
import { AddCar } from '@/components/add-car';
import { Gallery } from '@/components/gallery';
import { availabilityLabels, canOrder, formatRub } from '@/lib/catalog';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export default async function CarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const car = (await getStorefront()).find(car => car.slug === slug);
  if (!car) notFound();

  return (
    <div className="wrap detail">
      <Gallery images={car.gallery} name={car.name} />
      <div className="product-intro">
        <p className="eyebrow">{availabilityLabels[car.status]}</p>
        <h1>{car.name}</h1>
        <p>{car.tagline}</p>
        <strong className="price">{car.priceRub > 0 ? formatRub(car.priceRub) : 'Цена уточняется'}</strong>
        {canOrder(car) && <AddCar id={car.id} />}
      </div>
      <section>
        <h2>ВИДЕООБЗОРЫ</h2>
        <div className="videos">
          {[0, 1].map(index => (
            <div className="video-placeholder" key={index}>
              {car.videoUrls[index]
                ? <video controls preload="none" src={car.videoUrls[index]} />
                : <span>ВИДЕО {index + 1}<small>Материал будет добавлен</small></span>}
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>ХАРАКТЕРИСТИКИ</h2>
        <dl className="specs">
          {Object.entries(car.specs).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </section>
      <section><h2>ОПИСАНИЕ</h2><p>{car.description}</p></section>
    </div>
  );
}
