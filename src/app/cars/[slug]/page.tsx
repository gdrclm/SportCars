import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { AddCar } from '@/components/add-car';
import { Gallery } from '@/components/gallery';
import { ProductVideos } from '@/components/product-videos';
import { availabilityLabels, formatRub, getDisplayPrice, resolveCarSlug } from '@/lib/catalog';
import { getStorefront } from '@/lib/storefront';

export const dynamic = 'force-dynamic';

export default async function CarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const canonical = resolveCarSlug(slug);
  const car = (await getStorefront()).find(car => car.slug === canonical);
  if (!car) notFound();
  if (slug !== canonical) permanentRedirect(`/cars/${canonical}`);
  const price = getDisplayPrice(car);

  return (
    <div className="product-page">
      <div className="back-row"><Link href="/">‹ Каталог автомобилей</Link></div>
      <Gallery key={car.slug} images={car.gallery} name={car.name} />
      <header className="detail-heading">
        <h1>{car.name}</h1>
        {car.tagline && <p>{car.tagline}</p>}
      </header>
      <div className="detail-actions">
        <div className="price">
          {car.priceRub > 0 && <span className="price-label">{availabilityLabels[car.status]}</span>}
          {car.priceRub <= 0 && price > 0 && <span className="price-label">Ориентировочная цена</span>}
          {price > 0 ? formatRub(price) : 'Цена уточняется'}
        </div>
        <AddCar car={car} />
      </div>
      <ProductVideos
        key={car.slug}
        name={car.name}
        videos={car.videoUrls}
        posters={[car.gallery[0] ?? car.image, car.gallery[1] ?? car.image]}
      />
      <section className="detail-section">
        <h2>Характеристики</h2>
        <dl className="spec-list">
          {Object.entries(car.specs).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <h2 className="desc-heading">Описание</h2>
        <p>{car.description}</p>
      </section>
    </div>
  );
}
