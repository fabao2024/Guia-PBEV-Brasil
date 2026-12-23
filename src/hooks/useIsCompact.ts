import { useSyncExternalStore } from 'react';

const QUERY = '(max-width: 639px)';

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener?.('change', onChange);
  return () => media?.removeEventListener?.('change', onChange);
};

/** Abaixo do breakpoint `sm`: cards de produto viram linhas compactas. */
export function useIsCompact(): boolean {
  return useSyncExternalStore(subscribe, () => Boolean(window.matchMedia?.(QUERY).matches), () => false);
}
