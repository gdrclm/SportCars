'use client';

import { createContext, useContext } from 'react';

export const StorefrontUI = createContext<{
  searchOpen: boolean;
  openContact: (model?: string) => void;
}>({
  searchOpen: false,
  openContact: () => undefined,
});

export function useStorefrontUI() {
  return useContext(StorefrontUI);
}
