import type { SubjectId } from './data';
import { TASKS, type Task } from './learning/tasks';

export type ExamItem = {
  no: number;
  title: string;
  part: 1 | 2;
};

export type SubjectExam = {
  name: string;
  minutes: number;
  items: ExamItem[];
};

const range = (from: number, to: number, titles: string[], part: 1 | 2): ExamItem[] =>
  titles.map((title, i) => ({ no: from + i, title, part }));

export const EXAMS: Record<SubjectId, SubjectExam> = {
  math: {
    name: 'ЕГЭ · Математика · профиль',
    minutes: 235,
    items: [
      ...range(1, 12, [
        'Планиметрия',
        'Векторы и координаты',
        'Стереометрия',
        'Вероятность',
        'Вероятность: сложные события',
        'Уравнения',
        'Производная на графике',
        'Текстовые задачи',
        'Функции и графики',
        'Производная: смысл',
        'Текстовые: движение и работа',
        'Исследование функций',
      ], 1),
      ...range(13, 19, [
        'Тригонометрические уравнения',
        'Стереометрия с доказательством',
        'Неравенства',
        'Экономическая задача',
        'Планиметрия с доказательством',
        'Параметр',
        'Теория чисел',
      ], 2),
    ],
  },
  physics: {
    name: 'ЕГЭ · Физика',
    minutes: 235,
    items: [
      ...range(1, 20, [
        'Кинематика',
        'Динамика и силы',
        'Законы сохранения',
        'Статика и гидростатика',
        'Молекулярная физика',
        'Термодинамика',
        'Электростатика',
        'Постоянный ток',
        'Магнитное поле',
        'Оптика',
        'Квантовая физика',
        'Астрономия',
        'Механика: графики',
        'МКТ: графики',
        'Электродинамика: анализ',
        'Оптика: анализ',
        'Квантовая физика: анализ',
        'Множественный выбор: механика',
        'Множественный выбор: электричество',
        'Соответствие: физика',
      ], 1),
      ...range(21, 26, [
        'Механика: расчёт',
        'МКТ и термодинамика: расчёт',
        'Электродинамика: расчёт',
        'Оптика: расчёт',
        'Квантовая физика: расчёт',
        'Комбинированная задача',
      ], 2),
    ],
  },
  cs: {
    name: 'ЕГЭ · Информатика',
    minutes: 235,
    items: [
      ...range(1, 27, [
        'Системы счисления',
        'Алгебра логики',
        'Поиск в базах данных',
        'Кодирование',
        'Анализ алгоритмов',
        'Циклы и программы',
        'Электронные таблицы',
        'Рекурсия и структуры',
        'Графы и пути',
        'Динамическое программирование',
        'Анализ данных',
        'Адресация в сети',
        'Количество путей',
        'Позиционные системы',
        'Кратчайший путь',
        'Рекурсивные алгоритмы',
        'Обработка чисел',
        'Робот и лабиринт',
        'Теория игр',
        'Теория игр: стратегия',
        'Теория игр: полный разбор',
        'Многопоточность',
        'Перебор',
        'Анализ строк',
        'Алгоритмы на массивы',
        'Сортировка и оптимизация',
        'Программирование',
      ], 1),
    ],
  },
};

export const SUBJECT_CODE: Record<SubjectId, string> = {
  math: 'М',
  physics: 'Ф',
  cs: 'И',
};

/** тема банка → номер задания ЕГЭ */
const TOPIC_TO_NO: Record<SubjectId, Record<string, number>> = {
  math: {
    'Планиметрия: треугольники': 1,
    'Стереометрия: тела вращения': 3,
    'Вероятность и статистика': 4,
    'Линейные и квадратные уравнения': 6,
    'Логарифмы и степени': 6,
    'Числа, дроби и проценты': 8,
    'Производная и графики': 7,
    Тригонометрия: 13,
    'Неравенства и системы': 15,
    'Экономические задачи': 16,
    Параметры: 18,
    'Теория чисел': 19,
    'Векторы и координаты': 2,
    'Вероятность: сложные события': 5,
    'Функции и графики': 9,
    'Производная: физический смысл': 10,
    'Текстовые: движение и работа': 11,
    'Исследование функций': 12,
    'Стереометрия: доказательство': 14,
    'Планиметрия: доказательство': 17,
  },
  physics: {
    Кинематика: 1,
    'Динамика и силы': 2,
    'Законы сохранения': 3,
    'Статика и гидростатика': 4,
    'Молекулярная физика': 5,
    Термодинамика: 6,
    Электростатика: 7,
    'Постоянный ток': 8,
    'Магнитное поле': 9,
    Оптика: 10,
    'Квантовая физика': 11,
    'Астрономия в ЕГЭ': 12,
    'Механика: графики': 13,
    'МКТ: графики': 14,
    'Электродинамика: анализ': 15,
    'Оптика: анализ': 16,
    'Квантовая физика: анализ': 17,
    'Множественный выбор: механика': 18,
    'Множественный выбор: электричество': 19,
    'Соответствие: физика': 20,
    'Механика: расчёт': 21,
    'МКТ и термодинамика: расчёт': 22,
    'Электродинамика: расчёт': 23,
    'Оптика: расчёт': 24,
    'Квантовая физика: расчёт': 25,
    'Комбинированная задача': 26,
  },
  cs: {
    'Системы счисления': 1,
    'Алгебра логики': 2,
    'Анализ алгоритмов': 5,
    'Программирование: циклы': 6,
    'Кодирование информации': 7,
    'Моделирование и таблицы': 7,
    'Разбор реальных вариантов': 7,
    Рекурсия: 8,
    'Структуры данных': 8,
    'Графы и пути': 9,
    'Динамическое программирование': 10,
    'Поиск в базах данных': 3,
    'Кодирование и условие Фано': 4,
    'Анализ данных': 11,
    'Адресация в сети': 12,
    'Количество путей': 13,
    'Позиционные системы': 14,
    'Кратчайший путь': 15,
    'Рекурсивные алгоритмы': 16,
    'Обработка чисел': 17,
    'Робот и лабиринт': 18,
    'Теория игр': 19,
    'Теория игр: стратегия': 20,
    'Теория игр: полный разбор': 21,
    'Многопоточность': 22,
    'Перебор': 23,
    'Анализ строк': 24,
    'Алгоритмы на массивы': 25,
    'Сортировка и оптимизация': 26,
    'Программирование': 27,
  },
};

export type BankTask = {
  task: Task;
  no: number;
  code: string;
};

const CODE_INDEX: Record<string, number> = {};

const bankCache: Partial<Record<SubjectId, BankTask[]>> = {};

export function bankTasks(subject: SubjectId): BankTask[] {
  const cached = bankCache[subject];
  if (cached) return cached;

  const map = TOPIC_TO_NO[subject] ?? {};
  const withNo = TASKS.filter((task) => task.subject === subject)
    .map((task) => ({ task, no: map[task.topic] ?? 0 }))
    .filter((item) => item.no > 0)
    .sort((a, b) => a.no - b.no || a.task.topic.localeCompare(b.task.topic));

  const result = withNo.map(({ task, no }) => {
    const key = `${subject}-${no}`;
    const index = (CODE_INDEX[key] = (CODE_INDEX[key] ?? 0) + 1);
    const code = `${SUBJECT_CODE[subject]}-${no}-${String(index).padStart(2, '0')}`;
    return { task, no, code };
  });

  bankCache[subject] = result;
  return result;
}

export const tasksForNumber = (subject: SubjectId, no: number): BankTask[] =>
  bankTasks(subject).filter((item) => item.no === no);

export const topicsForNumber = (
  subject: SubjectId,
  no: number,
): { title: string; items: BankTask[] }[] => {
  const groups = new Map<string, BankTask[]>();
  for (const item of tasksForNumber(subject, no)) {
    const list = groups.get(item.task.topic) ?? [];
    list.push(item);
    groups.set(item.task.topic, list);
  }
  return [...groups.entries()].map(([title, items]) => ({ title, items }));
};

export const similarTasks = (subject: SubjectId, task: Task, limit = 3): BankTask[] => {
  const all = bankTasks(subject);
  const self = all.find((item) => item.task.id === task.id);
  const sameTopic = all.filter(
    (item) => item.task.id !== task.id && item.task.topic === task.topic,
  );
  const sameNumber = all.filter(
    (item) =>
      item.task.id !== task.id &&
      item.task.topic !== task.topic &&
      item.no === self?.no,
  );
  return [...sameTopic, ...sameNumber].slice(0, limit);
};

export const examSummary = (subject: SubjectId) => {
  const exam = EXAMS[subject];
  const count = bankTasks(subject).length;
  const part1 = exam.items.filter((item) => item.part === 1).length;
  const part2 = exam.items.length - part1;
  return { exam, count, part1, part2 };
};
