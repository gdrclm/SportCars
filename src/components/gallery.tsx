'use client';

import { useState } from 'react';
import Image from 'next/image';

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const current = Math.min(selected, images.length - 1);
  if (current < 0) return null;

  const hasGallery = images.length > 1;

  function change(offset: number) {
    setSelected(index => (Math.min(index, images.length - 1) + offset + images.length) % images.length);
  }

  return (
    <div className="gallery">
      <div className={hasGallery ? "gallery-stage gallery-stage-with-navigation" : "gallery-stage"}>
        {hasGallery && <button type="button" onClick={() => change(-1)} aria-label="Предыдущий кадр">‹</button>}
        <Image
          src={images[current]}
          width={1100}
          height={760}
          sizes="(max-width: 760px) 100vw, 1100px"
          alt={`${name}, фото ${current + 1} из ${images.length}`}
        />
        {hasGallery && <button type="button" onClick={() => change(1)} aria-label="Следующий кадр">›</button>}
      </div>
      {hasGallery && (
        <div className="gallery-dots" role="group" aria-label="Фотографии автомобиля">
          {images.map((url, index) => (
            <button
              type="button"
              key={`${index}:${url}`}
              aria-label={`Фото ${index + 1}`}
              aria-pressed={current === index}
              onClick={() => setSelected(index)}
              className={current === index ? 'active' : undefined}
            >
              <Image src={url} width={120} height={80} sizes="60px" alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
