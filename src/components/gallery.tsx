'use client';

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';
import { publicMediaUrl } from '@/lib/public-media-url';

type Swipe = {
  pointer: number;
  x: number;
  y: number;
  width: number;
  startedAt: number;
  dragging: boolean;
};

const translate = (distance: string) => `translate3d(${distance}, 0, 0)`;

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe | null>(null);
  const motion = useRef<Animation | null>(null);
  const current = Math.min(selected, images.length - 1);
  const hasGallery = images.length > 1;

  useLayoutEffect(() => {
    const element = track.current;
    return () => {
      motion.current?.cancel();
      motion.current = null;
      if (element) element.style.transform = '';
      swipe.current = null;
    };
  }, [current, images.length]);

  useEffect(() => {
    const scroller = strip.current;
    const active = scroller?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (scroller && active) {
      scroller.scrollLeft = active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2;
    }
  }, [current]);

  if (current < 0) return null;

  function slideIndex(offset: number) {
    return (current + offset + images.length) % images.length;
  }

  function settle(direction: -1 | 0 | 1) {
    const element = track.current;
    if (!element || motion.current) return;
    if (!direction && !element.style.transform) return;

    const target = slideIndex(direction);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !element.animate) {
      element.style.transform = '';
      setSelected(target);
      return;
    }

    const animation = element.animate([
      { transform: element.style.transform || translate('0px') },
      { transform: translate(`${-direction * 100}%`) },
    ], { duration: direction ? 245 : 185, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'forwards' });
    motion.current = animation;
    animation.finished.then(() => {
      if (motion.current !== animation) return;
      if (direction) {
        setSelected(target);
      } else {
        element.style.transform = '';
        motion.current = null;
        animation.cancel();
      }
    }, () => undefined);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!hasGallery || !event.isPrimary || event.button !== 0 || motion.current) return;
    if ((event.target as Element).closest('button')) return;
    swipe.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      width: event.currentTarget.clientWidth,
      startedAt: event.timeStamp,
      dragging: false,
    };
  }

  function dragSlide(event: PointerEvent<HTMLDivElement>) {
    const active = swipe.current;
    if (!active || active.pointer !== event.pointerId || !track.current) return;

    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    if (!active.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        swipe.current = null;
        return;
      }
      active.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    const distance = Math.max(-active.width, Math.min(dx, active.width));
    track.current.style.transform = translate(`${distance}px`);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const active = swipe.current;
    if (!active || active.pointer !== event.pointerId) return;
    swipe.current = null;
    if (!active.dragging) return;

    const distance = event.clientX - active.x;
    const speed = Math.abs(distance) / Math.max(event.timeStamp - active.startedAt, 1);
    const clearSwipe = Math.abs(distance) >= Math.min(95, active.width * .23);
    const flick = Math.abs(distance) >= 28 && speed > .42;
    settle(cancelled || !(clearSwipe || flick) ? 0 : distance < 0 ? 1 : -1);
  }

  function select(index: number) {
    swipe.current = null;
    motion.current?.cancel();
    motion.current = null;
    if (track.current) track.current.style.transform = '';
    setSelected(index);
  }

  return (
    <section className="gallery" aria-label="Галерея фотографий" onKeyDown={event => {
      if (!hasGallery || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      settle(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
      <div
        className="slider-stage car-media"
        onPointerDown={startSwipe}
        onPointerMove={dragSlide}
        onPointerUp={finishSwipe}
        onPointerCancel={event => finishSwipe(event, true)}
        onLostPointerCapture={event => finishSwipe(event, true)}
        onPointerLeave={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) finishSwipe(event, true);
        }}
      >
        <div className="gallery-track" ref={track}>
          {(hasGallery ? [-1, 0, 1] : [0]).map(offset => {
            const index = slideIndex(offset);
            const position = offset < 0 ? 'previous' : offset > 0 ? 'next' : 'current';
            return (
              <div key={images.length === 2 ? `${index}:${offset}` : index} className={`gallery-slide ${position}`} aria-hidden={offset !== 0 || undefined}>
                <Image
                  src={publicMediaUrl(images[index])}
                  fill
                  sizes="(max-width: 760px) 100vw, (max-width: 1400px) 80vw, 1100px"
                  alt={offset === 0 ? `${name}, фото ${current + 1} из ${images.length}` : ''}
                  className="real-photo"
                  draggable={false}
                  loading="eager"
                  priority={current === 0 && offset === 0}
                />
              </div>
            );
          })}
        </div>
        {hasGallery && <>
          <button type="button" className="slide-arrow prev" onClick={() => settle(-1)} aria-label="Предыдущий кадр">‹</button>
          <button type="button" className="slide-arrow next" onClick={() => settle(1)} aria-label="Следующий кадр">›</button>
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
                onClick={() => select(index)}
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
