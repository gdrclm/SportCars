'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { publicMediaUrl } from '@/lib/public-media-url';

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const current = Math.min(selected, images.length - 1);
  const hasGallery = images.length > 1;

  useEffect(() => {
    const scroller = strip.current;
    const active = scroller?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (scroller && active) {
      scroller.scrollLeft = active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2;
    }
  }, [current]);

  if (current < 0) return null;

  function change(offset: number) {
    setSelected(index => (Math.min(index, images.length - 1) + offset + images.length) % images.length);
  }

  return (
    <section className="gallery" aria-label="Галерея фотографий" onKeyDown={event => {
      if (!hasGallery || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
      <div
        className="slider-stage car-media"
        onTouchStart={event => {
          const point = event.touches[0];
          touch.current = { x: point.clientX, y: point.clientY };
        }}
        onTouchEnd={event => {
          const start = touch.current;
          touch.current = null;
          if (!start || !hasGallery) return;
          const point = event.changedTouches[0];
          const dx = point.clientX - start.x;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(point.clientY - start.y)) change(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => { touch.current = null; }}
      >
        <Image
          src={publicMediaUrl(images[current])}
          fill
          sizes="(max-width: 760px) 100vw, (max-width: 1400px) 80vw, 1100px"
          alt={`${name}, фото ${current + 1} из ${images.length}`}
          className="real-photo"
          priority={current === 0}
        />
        {hasGallery && <>
          <button type="button" className="slide-arrow prev" onClick={() => change(-1)} aria-label="Предыдущий кадр">‹</button>
          <button type="button" className="slide-arrow next" onClick={() => change(1)} aria-label="Следующий кадр">›</button>
          <span className="slide-count" aria-live="polite">{current + 1} / {images.length}</span>
        </>}
      </div>
      {hasGallery && (
        <>
          <p className="slider-caption">Фото {current + 1}</p>
          <div className="thumb-strip" ref={strip} role="group" aria-label="Выбрать фотографию">
            {images.map((url, index) => (
              <button
                type="button"
                key={`${index}:${url}`}
                aria-label={`Фото ${index + 1}`}
                aria-pressed={current === index}
                onClick={() => setSelected(index)}
                className="thumb"
              >
                <Image src={publicMediaUrl(url)} fill sizes="92px" className="real-photo" alt="" />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
