'use client';

import { useEffect, useRef, useState } from 'react';
import { publicMediaUrl } from '@/lib/public-media-url';
import { StorefrontIcon } from './storefront-icon';

type NativeVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
};

function VideoPreview({ index, url, poster, open }: {
  index: number;
  url?: string;
  poster?: string;
  open: (index: number, trigger: HTMLButtonElement) => void;
}) {
  const label = `Видео ${index + 1}`;
  return (
    <div className="video-item">
      {url ? (
        <button
          type="button"
          className="video-preview"
          aria-label={`Открыть: ${label}`}
          aria-haspopup="dialog"
          onClick={event => open(index, event.currentTarget)}
        >
          {poster && <img src={publicMediaUrl(poster)} alt="" loading="lazy" decoding="async" />}
          <span className="video-preview-play"><StorefrontIcon name="play" /></span>
        </button>
      ) : (
        <div className="video-empty"><StorefrontIcon name="video" /><small>Видео ещё не добавлено</small></div>
      )}
      <div className="video-caption">{label}</div>
    </div>
  );
}

export function ProductVideos({ name, videos, posters }: {
  name: string;
  videos: string[];
  posters: string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<NativeVideo>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const positions = useRef(new Map<string, number>());
  const [active, setActive] = useState(0);
  const [canSeek, setCanSeek] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const hasVideos = videos.length > 0;
  const fullscreen = nativeFullscreen || expanded;

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const syncFullscreen = () => {
      const current = document.fullscreenElement;
      setNativeFullscreen(Boolean(current && (current === frame.current || current === player)));
    };
    const entered = () => setNativeFullscreen(true);
    const exited = () => setNativeFullscreen(false);
    document.addEventListener('fullscreenchange', syncFullscreen);
    player.addEventListener('webkitbeginfullscreen', entered);
    player.addEventListener('webkitendfullscreen', exited);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      player.removeEventListener('webkitbeginfullscreen', entered);
      player.removeEventListener('webkitendfullscreen', exited);
    };
  }, [hasVideos]);

  function rememberPosition(player: HTMLVideoElement) {
    const src = player.getAttribute('src');
    if (src && player.readyState >= 1) positions.current.set(src, player.ended ? 0 : player.currentTime);
  }

  function openVideo(index: number, trigger: HTMLButtonElement) {
    const player = video.current;
    const modal = dialog.current;
    if (!player || !modal || modal.open) return;

    const src = publicMediaUrl(videos[index]);
    if (player.getAttribute('src') !== src) {
      rememberPosition(player);
      setCanSeek(false);
      player.poster = posters[index] ? publicMediaUrl(posters[index]) : '';
      player.src = src;
    }
    opener.current = trigger;
    setActive(index);
    modal.showModal();
    void player.play().catch(() => undefined);
  }

  function closeVideo() {
    const player = video.current;
    if (player) {
      player.pause();
      rememberPosition(player);
    }
    const current = document.fullscreenElement;
    const exitingFullscreen = current && (current === frame.current || current === player)
      ? document.exitFullscreen().catch(() => undefined)
      : undefined;
    setExpanded(false);
    dialog.current?.close();
    const restoreFocus = () => {
      if (!dialog.current?.open) opener.current?.focus({ preventScroll: true });
    };
    if (exitingFullscreen) void exitingFullscreen.then(restoreFocus);
    else restoreFocus();
  }

  async function toggleFullscreen() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    const container = frame.current;
    const player = video.current;
    if (!container || !player) return;

    if (nativeFullscreen) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
      else player.webkitExitFullscreen?.();
      return;
    }

    try {
      if (document.fullscreenEnabled && container.requestFullscreen) {
        await container.requestFullscreen();
        if (!dialog.current?.open && document.fullscreenElement === container) {
          await document.exitFullscreen();
        }
        return;
      }
      if (player.webkitEnterFullscreen && player.readyState >= 1) {
        player.webkitEnterFullscreen();
        return;
      }
    } catch {
      // The expanded layout also works when the browser blocks native fullscreen.
    }
    if (dialog.current?.open) setExpanded(true);
  }

  function seek(seconds: number) {
    const player = video.current;
    if (!player || !Number.isFinite(player.duration)) return;
    player.currentTime = Math.max(0, Math.min(player.duration, player.currentTime + seconds));
  }

  return (
    <section className="detail-section" id="video" aria-labelledby="video-title">
      <h2 id="video-title">Видео</h2>
      <div className="videos-row">
        {[0, 1].map(index => <VideoPreview key={index} index={index} url={videos[index]} poster={posters[index]} open={openVideo} />)}
      </div>
      {videos.length > 2 && (
        <details className="more-videos">
          <summary>Ещё видео ({videos.length - 2})</summary>
          <div className="videos-row">
            {videos.slice(2).map((url, index) => <VideoPreview key={url} index={index + 2} url={url} open={openVideo} />)}
          </div>
        </details>
      )}

      {hasVideos && (
        <dialog
          className="video-dialog"
          ref={dialog}
          aria-labelledby="video-player-title"
          data-expanded={expanded || undefined}
          onClick={event => {
            if (event.target === event.currentTarget) closeVideo();
          }}
          onCancel={event => {
            event.preventDefault();
            if (expanded) setExpanded(false);
            else closeVideo();
          }}
        >
          <div className="video-player" ref={frame}>
            <header className="video-player-header">
              <div>
                <h3 id="video-player-title">Видео {active + 1}</h3>
                <span>{name}</span>
              </div>
              <button type="button" className="video-player-button" onClick={closeVideo}>Свернуть</button>
            </header>
            <div className="video-screen">
              <video
                ref={video}
                controls
                playsInline
                preload="metadata"
                aria-label={`${name}, видео ${active + 1}`}
                onLoadedMetadata={event => {
                  const player = event.currentTarget;
                  const previous = positions.current.get(player.getAttribute('src') ?? '') ?? 0;
                  if (Number.isFinite(player.duration) && previous > 0 && previous < player.duration) {
                    player.currentTime = previous;
                  }
                }}
                onDurationChange={event => {
                  const { duration } = event.currentTarget;
                  setCanSeek(Number.isFinite(duration) && duration > 0);
                }}
              />
            </div>
            <div className="video-player-actions">
              <button type="button" className="video-player-button" aria-label="Назад на 10 секунд" disabled={!canSeek} onClick={() => seek(-10)}>−10 с</button>
              <button type="button" className="video-player-button" aria-label="Вперёд на 10 секунд" disabled={!canSeek} onClick={() => seek(10)}>+10 с</button>
              <button type="button" className="video-player-button video-fullscreen" onClick={toggleFullscreen}>
                <StorefrontIcon name={fullscreen ? 'exitFullscreen' : 'fullscreen'} />
                {fullscreen ? 'Обычный размер' : 'На весь экран'}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
