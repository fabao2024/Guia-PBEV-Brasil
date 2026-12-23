import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/** Repete o download antes de desistir: rede de celular oscila. */
export async function importWithRetry<T>(load: () => Promise<T>, attempts = 3, delayMs = 700): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await load();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithRetry<T extends ComponentType<any>>(load: () => Promise<{ default: T }>): LazyExoticComponent<T> {
  return lazy(() => importWithRetry(load));
}
