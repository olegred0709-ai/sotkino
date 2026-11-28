export type HomeSubject = {
  id: 'math' | 'physics' | 'chemistry' | 'biology';
  index: string;
  title: string;
  description: string;
  meta: string;
  href?: string;
  soon?: boolean;
};

export const HOME_SUBJECTS: HomeSubject[] = [
  {
    id: 'math',
    index: '01',
    title: 'Математика',
    description: 'Функции, геометрия и логика — от первой формулы до последней задачи.',
    meta: '24 темы · 640 заданий',
    href: '#/math',
  },
  {
    id: 'physics',
    index: '02',
    title: 'Физика',
    description: 'Механика, электричество и оптика — с моделями, векторами и опытами.',
    meta: '21 тема · 480 заданий',
    href: '#/physics',
  },
  {
    id: 'chemistry',
    index: '03',
    title: 'Химия',
    description: 'Структуры, реакции и расчёты — без зубрёжки и случайных формул.',
    meta: '18 тем',
    soon: true,
  },
  {
    id: 'biology',
    index: '04',
    title: 'Биология',
    description: 'От клетки до экосистемы — схемы, которые действительно запоминаются.',
    meta: '16 тем',
    soon: true,
  },
];
