import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { AddCar } from '@/components/add-car';
import { Gallery } from '@/components/gallery';
import { StorefrontIcon } from '@/components/storefront-icon';
import { availabilityLabels, formatRub, getDisplayPrice, resolveCarSlug } from '@/lib/catalog';
import { getStorefront } from '@/lib/storefront';
import { publicMediaUrl } from '@/lib/public-media-url';

export const dynamic = 'force-dynamic';

function ProductVideo({ name, index, url, poster }: { name: string; index: number; url?: string; poster?: string }) {
  const label = `Видео ${index + 1}`;
  return (
    <div className="video-item">
      {url ? <video controls playsInline preload="none" src={publicMediaUrl(url)} poster={poster ? publicMediaUrl(poster) : undefined} aria-label={`${name}, ${label.toLowerCase()}`} /> : (
        <div className="video-empty"><StorefrontIcon name="video" /><small>Видео ещё не добавлено</small></div>
      )}
      <div className="video-caption">{label}</div>
    </div>
  );
}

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
      <section className="detail-section" id="video" aria-labelledby="video-title">
        <h2 id="video-title">Видео</h2>
        <div className="videos-row">
          {[0, 1].map(index => <ProductVideo key={index} name={car.name} url={car.videoUrls[index]} poster={car.gallery[index] ?? car.image} index={index} />)}
        </div>
        {car.videoUrls.length > 2 && (
          <details className="more-videos">
            <summary>Ещё видео ({car.videoUrls.length - 2})</summary>
            <div className="videos-row">
              {car.videoUrls.slice(2).map((url, index) => <ProductVideo key={url} name={car.name} url={url} index={index + 2} />)}
            </div>
          </details>
        )}
      </section>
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
