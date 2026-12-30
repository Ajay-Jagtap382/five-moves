import { useSyncExternalStore } from 'react';

/** Addresses live behind the #, so the site works on any plain file host. */
export type Route =
  { page: 'town' | 'java' | 'you' | 'hall' } | { page: 'play' | 'check' | 'round'; level: string };

function read(hash: string): Route {
  const [, page, level] = hash.split('/');
  if ((page === 'play' || page === 'check') && level) return { page, level };
  if (page === 'hall') return level ? { page: 'round', level } : { page };
  if (page === 'java' || page === 'you') return { page };
  return { page: 'town' };
}

let route = read(location.hash);
const listeners = new Set<() => void>();
const open = (hash: string) => {
  route = read(hash);
  window.scrollTo(0, 0);
  listeners.forEach((tell) => tell());
};
window.addEventListener('hashchange', () => open(location.hash));

/** A preview runs inside another page, which keeps the address to itself. So it routes without one. */
export const isPreview = Boolean(import.meta.env.VITE_PREVIEW);
if (isPreview)
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest?.('a[href^="#/"]');
    if (!link) return;
    event.preventDefault();
    open(link.getAttribute('href')!);
  });
export const useRoute = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => void listeners.delete(tell);
    },
    () => route,
  );
export const go = (path: string) => {
  if (isPreview) open(`#${path}`);
  else location.hash = path;
};
