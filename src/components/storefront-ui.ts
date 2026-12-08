'use client';

import { createContext, useContext } from 'react';

export const StorefrontUI = createContext<{
  searchOpen: boolean;
  openContact: (model?: string) => void;
  openOrderRequest: (models: string[]) => void;
}>({
  searchOpen: false,
  openContact: () => undefined,
  openOrderRequest: () => undefined,
});

export function useStorefrontUI() {
  return useContext(StorefrontUI);
}
