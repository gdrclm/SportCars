import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StorefrontShell } from '@/components/storefront-shell';
import { StoreProvider } from '@/store/provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'REDLINE MOTORSPORT — радиоуправляемые автомобили',
  description: 'Каталог радиоуправляемых внедорожников Ghost Rabbit и платформы для киносъёмки CineMover Master',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <StoreProvider><StorefrontShell>{children}</StorefrontShell></StoreProvider>
      </body>
    </html>
  );
}
