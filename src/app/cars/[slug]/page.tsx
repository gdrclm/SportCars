import { notFound, permanentRedirect } from 'next/navigation';
import { AddCar } from '@/components/add-car';
import { Gallery } from '@/components/gallery';
import { availabilityLabels, canOrder, formatRub, resolveCarSlug } from '@/lib/catalog';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export default async function CarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const canonical = resolveCarSlug(slug);
  const car = (await getStorefront()).find(car => car.slug === canonical);
  if (!car) notFound();
  if (slug !== canonical) permanentRedirect(`/cars/${canonical}`);

  return (
    <div className="wrap detail">
      <Gallery images={car.gallery} name={car.name} />
      <div className="product-intro">
        {car.priceRub > 0 && <p className="eyebrow">{availabilityLabels[car.status]}</p>}
        <h1>{car.name}</h1>
        <p>{car.tagline}</p>
        <strong className="price">{car.priceRub > 0 ? formatRub(car.priceRub) : 'Цена уточняется'}</strong>
        {canOrder(car) && <AddCar id={car.id} />}
      </div>
      <section>
        <h2>ХАРАКТЕРИСТИКИ</h2>
        <dl className="specs">
          {Object.entries(car.specs).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </section>
      <section><h2>ОПИСАНИЕ</h2><p>{car.description}</p></section>
      {car.videoUrls.length > 0 && (
        <section>
          <h2>ВИДЕООБЗОРЫ</h2>
          <div className="videos">
            {car.videoUrls.map((url, index) => (
              <div className="video-tile" key={url}>
                <video controls playsInline preload="none" src={url} aria-label={`${car.name}, видео ${index + 1}`} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
