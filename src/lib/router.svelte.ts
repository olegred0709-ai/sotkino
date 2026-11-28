import { tick } from 'svelte';

export type Route =
  | { name: 'home' }
  | { name: 'subject'; id: 'math' | 'physics' | 'cs' }
  | { name: 'trainer' }
  | { name: 'dashboard' }
  | { name: 'theory'; id: 'math' | 'physics' | 'cs' }
  | { name: 'notfound' };

const parse = (hash: string): Route => {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '');
  if (!path) return { name: 'home' };
  if (path === 'trainer') return { name: 'trainer' };
  if (path === 'dashboard') return { name: 'dashboard' };
  if (path === 'math' || path === 'physics' || path === 'cs') {
    return { name: 'subject', id: path };
  }
  const theory = path.match(/^theory\/(math|physics|cs)$/);
  if (theory) return { name: 'theory', id: theory[1] as 'math' | 'physics' | 'cs' };
  return { name: 'notfound' };
};

/** Текущий маршрут. Объект-обёртка нужен, чтобы union можно было заменять целиком. */
export const nav = $state<{ route: Route }>({ route: parse(location.hash) });

window.addEventListener('hashchange', () => {
  nav.route = parse(location.hash);
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
});

export const navigate = (path: string): void => {
  const target = path.startsWith('#') ? path : `#${path}`;
  if (location.hash === target) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  location.hash = target;
};

export const href = (path: string): string => `#${path}`;

export const isActive = (path: string): boolean => {
  const current = location.hash || '#/';
  if (path === '/') return current === '#/' || current === '#' || current === '';
  return current.startsWith(`#${path}`);
};

export async function showHomeSection(id: string): Promise<void> {
  if (nav.route.name !== 'home') {
    await new Promise<void>((resolve) => {
      window.addEventListener('hashchange', () => resolve(), { once: true });
      navigate('/');
    });
  }

  await tick();
  const section = document.getElementById(id);
  section?.querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true });
  section?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
