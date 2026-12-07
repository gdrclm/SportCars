import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StorefrontShell } from '@/components/storefront-shell';
import { StoreProvider } from '@/store/provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'REDLINE MOTORSPORT — радиоуправляемые автомобили',
  description: 'Каталог радиоуправляемых моделей Ghost Rabbit в масштабе 1:5',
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
