export type HomeSubject = {
  id: 'math' | 'physics' | 'cs' | 'chemistry' | 'biology';
  title: string;
  description: string;
  href?: string;
  soon?: boolean;
};

export const HOME_SUBJECTS: HomeSubject[] = [
  {
    id: 'math',
    title: 'Математика',
    description: 'Функции, уравнения и геометрия.',
    href: '#/math',
  },
  {
    id: 'physics',
    title: 'Физика',
    description: 'Механика, электричество и оптика.',
    href: '#/physics',
  },
  {
    id: 'cs',
    title: 'Информатика',
    description: 'Логика, алгоритмы и программирование.',
    href: '#/cs',
  },
  {
    id: 'chemistry',
    title: 'Химия',
    description: 'Строение веществ, реакции и расчёты.',
    soon: true,
  },
  {
    id: 'biology',
    title: 'Биология',
    description: 'От строения клетки до экосистем.',
    soon: true,
  },
];
