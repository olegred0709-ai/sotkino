import { tick } from 'svelte';

export type SubjectId = 'math' | 'physics' | 'cs';

export type Route =
  | { name: 'home' }
  | { name: 'subject'; id: SubjectId }
  | { name: 'topic'; id: SubjectId; index: number }
  | { name: 'trainer'; subject?: SubjectId; topic?: number; review?: boolean }
  | { name: 'variant'; number: string; subject: SubjectId }
  | { name: 'theory'; subject?: SubjectId }
  | { name: 'theoryArticle'; id: SubjectId; slug: string }
  | { name: 'notes'; subject?: SubjectId }
  | { name: 'note'; subject: SubjectId; slug: string }
  | { name: 'bank' }
  | { name: 'bankSubject'; id: SubjectId }
  | { name: 'bankNumber'; id: SubjectId; no: number }
  | { name: 'bankTopic'; id: SubjectId; no: number; topic: number }
  | { name: 'board'; board?: number }
  | { name: 'dashboard' }
  | { name: 'legal' }
  | { name: 'notfound' };

const SUBJECTS: SubjectId[] = ['math', 'physics', 'cs'];

const isSubject = (value: string | undefined): value is SubjectId =>
  value === 'math' || value === 'physics' || value === 'cs';

const parse = (hash: string): Route => {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!path) return { name: 'home' };

  const parts = path.split('/');
  const [head, second, third] = parts;

  if (head === 'trainer') {
    if (!second) return { name: 'trainer' };
    if (!isSubject(second)) return { name: 'notfound' };
    if (!third) return { name: 'trainer', subject: second };
    if (third === 'review') return { name: 'trainer', subject: second, review: true };
    const index = Number(third);
    if (Number.isInteger(index) && index >= 0) {
      return { name: 'trainer', subject: second, topic: index };
    }
    return { name: 'notfound' };
  }

  if (head === 'variant') {
    if (second && /^\d{8}$/.test(second) && isSubject(third)) {
      return { name: 'variant', number: second, subject: third };
    }
    return { name: 'notfound' };
  }

  if (head === 'theory') {
    if (!second) return { name: 'theory' };
    if (!isSubject(second)) return { name: 'notfound' };
    if (!third) return { name: 'theory', subject: second };
    return { name: 'theoryArticle', id: second, slug: third };
  }

  if (head === 'notes') {
    if (!second) return { name: 'notes' };
    if (!isSubject(second)) return { name: 'notfound' };
    if (!third) return { name: 'notes', subject: second };
    return { name: 'note', subject: second, slug: third };
  }

  if (head === 'dashboard' && !second) return { name: 'dashboard' };
  if (head === 'legal' && !second) return { name: 'legal' };

  if (head === 'topic') {
    if (isSubject(second)) {
      const index = Number(third);
      if (Number.isInteger(index) && index >= 0) return { name: 'topic', id: second, index };
    }
    return { name: 'notfound' };
  }

  if (head === 'bank') {
    if (!second) return { name: 'bank' };
    if (!isSubject(second)) return { name: 'notfound' };
    if (!third) return { name: 'bankSubject', id: second };
    const no = Number(third);
    if (!Number.isInteger(no) || no <= 0) return { name: 'notfound' };
    const fourth = parts[3];
    if (fourth === undefined) return { name: 'bankNumber', id: second, no };
    const topic = Number(fourth);
    if (!Number.isInteger(topic) || topic < 0) return { name: 'notfound' };
    return { name: 'bankTopic', id: second, no, topic };
  }

  if (head === 'board') {
    if (!second) return { name: 'board' };
    const board = Number(second);
    if (Number.isInteger(board) && board >= 1 && board <= 3) {
      return { name: 'board', board: board - 1 };
    }
    return { name: 'notfound' };
  }

  if (!second && SUBJECTS.includes(head as SubjectId)) {
    return { name: 'subject', id: head as SubjectId };
  }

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
  void nav.route;
  const current = location.hash || '#/';
  if (path === '/') return current === '#/' || current === '#' || current === '';
  return current.startsWith(`#${path}`);
};

export const currentSubject = (): SubjectId | undefined => {
  const route = nav.route;
  if (route.name === 'subject') return route.id;
  if (route.name === 'topic') return route.id;
  if (route.name === 'bankSubject' || route.name === 'bankNumber' || route.name === 'bankTopic') return route.id;
  if (route.name === 'trainer' || route.name === 'variant') return route.subject;
  if (route.name === 'theory' || route.name === 'notes') return route.subject;
  if (route.name === 'theoryArticle') return route.id;
  if (route.name === 'note') return route.subject;
  return undefined;
};

export async function showHomeSection(id: string): Promise<void> {
  if (nav.route.name !== 'home') {
    await new Promise<void>((resolve) => {
      window.addEventListener('hashchange', () => resolve(), { once: true });
      navigate('/');
    });
  }

  await tick();

  let section: HTMLElement | null = null;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    section = document.getElementById(id);
    if (section) break;
    await new Promise<void>((resolve) => window.setTimeout(resolve, 40));
  }

  section?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
