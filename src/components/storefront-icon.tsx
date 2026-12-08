import type { ReactNode } from 'react';

const shapes = {
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  cart: <><path d="M3 4h2l3 12h11l3-9H6" /><circle cx="9" cy="20" r="1.3" /><circle cx="18" cy="20" r="1.3" /></>,
  car: <path d="m4 11 2-5h12l2 5M3 11h18v7H3zM5 18v2m14-2v2M6 14h2m8 0h2" />,
  tool: <path d="M14 7a6 6 0 0 0-8-3l4 4-2 3-4-4a6 6 0 0 0 8 8l6 6 3-3-7-7z" />,
  battery: <><rect x="3" y="7" width="17" height="12" rx="2" /><path d="M20 11h2v4h-2M8 11v4m-2-2h4m4 0h3M6 7V4m11 3V4" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  video: <><rect x="3" y="5" width="13" height="14" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
  fullscreen: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" />,
  exitFullscreen: <path d="M4 9h5V4m6 0v5h5M9 20v-5H4m11 5v-5h5" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  send: <path d="m3 10 18-7-6 18-4-7-8-4Zm8 4L21 3" />,
  phone: <path d="M7 3 4 5c-2 7 8 17 15 15l2-3-5-3-2 2c-3-1-5-3-6-6l2-2z" />,
  play: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3z" /></>,
} satisfies Record<string, ReactNode>;

export function StorefrontIcon({ name }: { name: keyof typeof shapes }) {
  return <svg className="storefront-icon" viewBox="0 0 24 24" aria-hidden="true">{shapes[name]}</svg>;
}
