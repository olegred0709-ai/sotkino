import { SUBJECTS, subjectById, type SubjectId } from '../data';
import { ARTICLES } from './theory';
import { NOTES } from './notes';
import { TASKS } from './tasks';

export type SearchKind = 'theory' | 'note' | 'task' | 'topic' | 'page';

export type SearchItem = {
  id: string;
  kind: SearchKind;
  badge: string;
  title: string;
  subtitle: string;
  href: string;
  subject?: SubjectId;
  haystack: string;
  titleNorm: string;
};

export type SearchResult = SearchItem & { score: number };

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const short = (value: string, limit: number): string =>
  value.length > limit ? `${value.slice(0, limit - 1).trimEnd()}…` : value;

const subjectName = (id: SubjectId): string => subjectById(id)?.name ?? id;

const pageItems: SearchItem[] = [
  {
    id: 'page-home',
    kind: 'page',
    badge: 'Раздел',
    title: 'Главная',
    subtitle: 'Понимай. Решай. Поступай.',
    href: '/',
    haystack: 'главная старт лендинг предметы',
    titleNorm: 'главная',
  },
  {
    id: 'page-bank',
    kind: 'page',
    badge: 'Раздел',
    title: 'Банк задач',
    subtitle: 'Все задачи ЕГЭ по номерам',
    href: '/bank',
    haystack: 'банк задач номера егэ задания поиск по номеру',
    titleNorm: 'банк задач',
  },
  {
    id: 'page-board',
    kind: 'page',
    badge: 'Раздел',
    title: 'Доска',
    subtitle: 'Бесконечная доска: рисование и задачи',
    href: '/board',
    haystack: 'доска холст рисование черновик бесконечная',
    titleNorm: 'доска',
  },
  {
    id: 'page-trainer',
    kind: 'page',
    badge: 'Раздел',
    title: 'Тренажёр',
    subtitle: 'Все задания с проверкой и разбором',
    href: '/trainer',
    haystack: 'тренажер задания практика задачи',
    titleNorm: 'тренажер',
  },
  {
    id: 'page-theory',
    kind: 'page',
    badge: 'Раздел',
    title: 'Теория',
    subtitle: 'Подробные разборы по темам ЕГЭ',
    href: '/theory',
    haystack: 'теория разборы конспекты статьи',
    titleNorm: 'теория',
  },
  {
    id: 'page-notes',
    kind: 'page',
    badge: 'Раздел',
    title: 'Конспекты',
    subtitle: 'Постеры с формулами: PNG и SVG',
    href: '/notes',
    haystack: 'конспекты шпаргалки постеры картинки формулы',
    titleNorm: 'конспекты',
  },
  {
    id: 'page-dashboard',
    kind: 'page',
    badge: 'Раздел',
    title: 'Личный кабинет',
    subtitle: 'Прогресс, серия дней и достижения',
    href: '/dashboard',
    haystack: 'кабинет прогресс статистика достижения',
    titleNorm: 'личный кабинет',
  },
  {
    id: 'page-legal',
    kind: 'page',
    badge: 'Раздел',
    title: 'Правовая информация',
    subtitle: 'Политика, соглашение и источники',
    href: '/legal',
    haystack: 'право документы конфиденциальность соглашение источники',
    titleNorm: 'правовая информация',
  },
];

const theoryItems: SearchItem[] = ARTICLES.map((article) => {
  const body = [
    article.title,
    article.intro,
    article.kicker,
    article.tags.join(' '),
    article.keyPoints.join(' '),
    article.sections.map((section) => [section.h, ...(section.p ?? []), ...(section.list ?? []), ...(section.formulas ?? [])].join(' ')).join(' '),
  ].join(' ');

  return {
    id: `theory-${article.subject}-${article.slug}`,
    kind: 'theory',
    badge: 'Теория',
    title: article.title,
    subtitle: `${subjectName(article.subject)} · ${article.level} · ${article.read}`,
    href: `/theory/${article.subject}/${article.slug}`,
    subject: article.subject,
    haystack: normalize(body),
    titleNorm: normalize(article.title),
  };
});

const noteItems: SearchItem[] = NOTES.map((note) => {
  const body = [
    note.title,
    note.subtitle,
    note.intro,
    note.tags.join(' '),
    note.blocks.map((block) => [
      block.h,
      ...(block.intro ? [block.intro] : []),
      ...(block.formulas ?? []),
      ...(block.rows?.map((row) => `${row.label} ${row.value}`) ?? []),
      ...(block.steps ?? []),
      ...(block.list ?? []),
    ].join(' ')).join(' '),
  ].join(' ');

  return {
    id: `note-${note.subject}-${note.slug}`,
    kind: 'note',
    badge: 'Конспект',
    title: note.title,
    subtitle: `${subjectName(note.subject)} · ${note.read} · постер`,
    href: `/notes/${note.subject}/${note.slug}`,
    subject: note.subject,
    haystack: normalize(body),
    titleNorm: normalize(note.title),
  };
});

const topicItems: SearchItem[] = SUBJECTS.flatMap((subject) =>
  subject.topicsList.map((topic, index) => ({
    id: `topic-${subject.id}-${index}`,
    kind: 'topic' as const,
    badge: 'Тема',
    title: topic.title,
    subtitle: `${subject.name} · ${topic.module} · ${topic.level}`,
    href: `/trainer/${subject.id}/${index}`,
    subject: subject.id,
    haystack: normalize(`${topic.title} ${topic.module} ${topic.level} ${subject.name}`),
    titleNorm: normalize(topic.title),
  })),
);

const taskItems: SearchItem[] = TASKS.map((task) => {
  const subject = SUBJECTS.find((item) => item.id === task.subject);
  const index = subject ? subject.topicsList.findIndex((topic) => topic.title === task.topic) : -1;
  const href = index >= 0 ? `/trainer/${task.subject}/${index}` : `/trainer/${task.subject}`;

  return {
    id: `task-${task.id}`,
    kind: 'task',
    badge: 'Задание',
    title: `${task.number} · ${task.topic}`,
    subtitle: short(task.question.replace(/\n+/g, ' '), 96),
    href,
    subject: task.subject,
    haystack: normalize(
      `${task.question} ${task.topic} ${task.number} ${task.options.join(' ')} ${task.solution.join(' ')} ${subject?.name ?? ''}`,
    ),
    titleNorm: normalize(`${task.number} ${task.topic}`),
  };
});

export const SEARCH_ITEMS: SearchItem[] = [
  ...pageItems,
  ...theoryItems,
  ...noteItems,
  ...topicItems,
  ...taskItems,
];

const kindWeight: Record<SearchKind, number> = {
  page: 5,
  theory: 4,
  note: 4,
  topic: 3,
  task: 2,
};

export const searchAll = (query: string, limit = 24): SearchResult[] => {
  const normalized = normalize(query);
  if (!normalized) return [];
  const words = normalized.split(' ').filter(Boolean);
  if (!words.length) return [];

  const results: SearchResult[] = [];

  for (const item of SEARCH_ITEMS) {
    let score = kindWeight[item.kind];
    let matches = true;

    for (const word of words) {
      if (!item.haystack.includes(word)) {
        matches = false;
        break;
      }
      if (item.titleNorm.startsWith(word)) score += 8;
      else if (item.titleNorm.includes(word)) score += 5;
      else score += 1;
    }

    if (!matches) continue;
    if (item.titleNorm === normalized) score += 20;
    results.push({ ...item, score });
  }

  return results
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'ru'))
    .slice(0, limit);
};

export const QUICK_SEARCHES = [
  { label: 'Логарифмы', href: '/theory/math/logarithms' },
  { label: 'Постоянный ток', href: '/theory/physics/current' },
  { label: 'Рекурсия', href: '/theory/cs/recursion' },
  { label: 'Все конспекты', href: '/notes' },
  { label: 'Тренажёр', href: '/trainer' },
];
