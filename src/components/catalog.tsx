'use client';

import { useEffect, useRef, useState } from 'react';
import { getDisplayPrice } from '@/lib/catalog';
import { CarCard, type CatalogCar } from './car-card';
import { StorefrontIcon } from './storefront-icon';
import { useStorefrontUI } from './storefront-ui';

type Sort = 'default' | 'name' | 'price-asc' | 'price-desc';
const names = new Intl.Collator('ru', { numeric: true });

function comparePrice(first: CatalogCar, second: CatalogCar, direction: number) {
  const firstPrice = getDisplayPrice(first);
  const secondPrice = getDisplayPrice(second);
  if (!firstPrice) return secondPrice ? 1 : 0;
  if (!secondPrice) return -1;
  return (firstPrice - secondPrice) * direction;
}

export function Catalog({ cars }: { cars: CatalogCar[] }) {
  const { searchOpen } = useStorefrontUI();
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [model, setModel] = useState('');
  const [sort, setSort] = useState<Sort>('default');

  useEffect(() => {
    if (searchOpen) search.current?.focus();
  }, [searchOpen]);

  const needle = query.trim().toLocaleLowerCase('ru');
  const results = cars.filter(car =>
    (!model || car.id === model) && `${car.name} ${car.tagline}`.toLocaleLowerCase('ru').includes(needle),
  );
  if (sort === 'name') results.sort((first, second) => names.compare(first.name, second.name));
  if (sort === 'price-asc') results.sort((first, second) => comparePrice(first, second, 1));
  if (sort === 'price-desc') results.sort((first, second) => comparePrice(first, second, -1));
  const priceSortingAvailable = cars.some(car => getDisplayPrice(car) > 0);

  function reset() {
    setQuery('');
    setModel('');
    setSort('default');
  }

  return (
    <div className={searchOpen ? 'catalog search-open' : 'catalog'}>
      <div className="sectionhead">
        <div>
          <div className="eyebrow">Каталог</div>
          <h1>Автомобили</h1>
        </div>
        <span className="result-count" aria-live="polite">{results.length} / {cars.length} авто</span>
      </div>
      <div className="toolbar" id="catalog-toolbar">
        <div className="filters" role="group" aria-label="Фильтр по модели">
          <button type="button" className="chip" aria-pressed={!model} onClick={() => setModel('')}>Все</button>
          {cars.map(car => (
            <button type="button" key={car.id} className="chip" aria-pressed={model === car.id} onClick={() => setModel(car.id)}>
              {car.name.replace(/^Ghost Rabbit /i, '')}
            </button>
          ))}
        </div>
        <div className="tools">
          <label className="search">
            <StorefrontIcon name="search" />
            <input id="catalog-search" type="search" placeholder="Марка, модель…" aria-label="Поиск автомобилей" ref={search} value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <select className="sort" aria-label="Сортировка" value={sort} onChange={event => setSort(event.target.value as Sort)}>
            <option value="default">По умолчанию</option>
            <option value="name">По названию</option>
            {priceSortingAvailable && <>
              <option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option>
            </>}
          </select>
        </div>
      </div>
      {results.length ? (
        <section className="cards" aria-label="Модели">
          {results.map((car, index) => <CarCard key={car.id} car={car} priority={index < 2} />)}
        </section>
      ) : (
        <div className="empty">
          <h2>{cars.length ? 'Ничего не найдено' : 'Каталог пока пуст'}</h2>
          {cars.length > 0 && <button className="secondary" type="button" onClick={reset}>Весь каталог</button>}
        </div>
      )}
    </div>
  );
}
