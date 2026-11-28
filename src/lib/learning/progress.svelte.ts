import type { SubjectId } from '../data';
import { SUBJECTS } from '../data';
import { TASKS, tasksBySubject, tasksByTopic, taskById } from './tasks';

export type Attempt = {
  taskId: string;
  correct: boolean;
  seconds: number;
  at: number;
};

type Stored = {
  attempts: Attempt[];
  variant: string;
  variantSubject: SubjectId;
  lastSubject: SubjectId;
};

const KEY = 'sotkino:progress:v2';
const MAX_ATTEMPTS = 800;

const isSubject = (value: unknown): value is SubjectId =>
  value === 'math' || value === 'physics' || value === 'cs';

const empty = (): Stored => ({
  attempts: [],
  variant: '',
  variantSubject: 'math',
  lastSubject: 'math',
});

const isAttempt = (value: unknown): value is Attempt => {
  if (!value || typeof value !== 'object') return false;
  const a = value as Partial<Attempt>;
  return (
    typeof a.taskId === 'string' &&
    typeof a.correct === 'boolean' &&
    typeof a.seconds === 'number' &&
    typeof a.at === 'number' &&
    !!taskById(a.taskId)
  );
};

const load = (): Stored => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Stored>;
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts.filter(isAttempt) : [],
      variant: typeof parsed.variant === 'string' ? parsed.variant : '',
      variantSubject: isSubject(parsed.variantSubject) ? parsed.variantSubject : 'math',
      lastSubject: isSubject(parsed.lastSubject) ? parsed.lastSubject : 'math',
    };
  } catch {
    return empty();
  }
};

/** Единое хранилище прогресса. Живёт в localStorage, без аккаунта и сервера. */
export const progress = $state<Stored>(load());

const persist = (): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* приватный режим — прогресс останется в памяти вкладки */
  }
};

export function recordAttempt(taskId: string, correct: boolean, seconds = 45): void {
  const task = taskById(taskId);
  if (!task) return;

  progress.attempts.push({
    taskId,
    correct,
    seconds: Math.min(1800, Math.max(1, Math.round(seconds))),
    at: Date.now(),
  });
  if (progress.attempts.length > MAX_ATTEMPTS) {
    progress.attempts.splice(0, progress.attempts.length - MAX_ATTEMPTS);
  }
  progress.lastSubject = task.subject;
  persist();
}

export type TaskStatus = 'none' | 'correct' | 'wrong';

export function taskStatus(taskId: string): TaskStatus {
  let attempted = false;
  for (const attempt of progress.attempts) {
    if (attempt.taskId !== taskId) continue;
    if (attempt.correct) return 'correct';
    attempted = true;
  }
  return attempted ? 'wrong' : 'none';
}

export function setLastSubject(subject: SubjectId): void {
  if (progress.lastSubject === subject) return;
  progress.lastSubject = subject;
  persist();
}

export function setVariant(number: string, subject: SubjectId): void {
  progress.variant = number;
  progress.variantSubject = subject;
  persist();
}

export const formatVariant = (value: string): string =>
  value.slice(0, 4) + (value.length > 4 ? ` ${value.slice(4)}` : '');

export function newVariantNumber(): string {
  return String(Math.floor(10_000_000 + Math.random() * 90_000_000));
}

export type SubjectStats = {
  total: number;
  solved: number;
  percent: number;
  attempts: number;
  accuracy: number;
  minutes: number;
  seconds: number;
  wrong: number;
};

export function subjectStats(subject: SubjectId): SubjectStats {
  const tasks = tasksBySubject(subject);
  const solved = tasks.filter((task) => taskStatus(task.id) === 'correct').length;
  let attempts = 0;
  let correctAttempts = 0;
  let seconds = 0;

  for (const attempt of progress.attempts) {
    const task = taskById(attempt.taskId);
    if (!task || task.subject !== subject) continue;
    attempts += 1;
    seconds += attempt.seconds;
    if (attempt.correct) correctAttempts += 1;
  }

  return {
    total: tasks.length,
    solved,
    percent: tasks.length ? Math.round((solved / tasks.length) * 100) : 0,
    attempts,
    accuracy: attempts ? Math.round((correctAttempts / attempts) * 100) : 0,
    minutes: Math.round(seconds / 60),
    seconds,
    wrong: tasks.filter((task) => taskStatus(task.id) === 'wrong').length,
  };
}

export type TopicStats = {
  total: number;
  solved: number;
  percent: number;
  attempted: number;
  wrong: number;
};

export function topicStats(subject: SubjectId, topic: string): TopicStats {
  const tasks = tasksByTopic(subject, topic);
  const solved = tasks.filter((task) => taskStatus(task.id) === 'correct').length;
  return {
    total: tasks.length,
    solved,
    percent: tasks.length ? Math.round((solved / tasks.length) * 100) : 0,
    attempted: tasks.filter((task) => taskStatus(task.id) !== 'none').length,
    wrong: tasks.filter((task) => taskStatus(task.id) === 'wrong').length,
  };
}

export type OverallStats = {
  total: number;
  solved: number;
  percent: number;
  attempts: number;
  accuracy: number;
  minutes: number;
  seconds: number;
};

export function overallStats(): OverallStats {
  const total = TASKS.length;
  const solved = TASKS.filter((task) => taskStatus(task.id) === 'correct').length;
  const attempts = progress.attempts.length;
  const correct = progress.attempts.filter((attempt) => attempt.correct).length;
  const seconds = progress.attempts.reduce((sum, attempt) => sum + attempt.seconds, 0);

  return {
    total,
    solved,
    percent: total ? Math.round((solved / total) * 100) : 0,
    attempts,
    accuracy: attempts ? Math.round((correct / attempts) * 100) : 0,
    minutes: Math.round(seconds / 60),
    seconds,
  };
}

export function nextTask(subject?: SubjectId) {
  const pool = subject ? tasksBySubject(subject) : TASKS;
  return pool.find((task) => taskStatus(task.id) !== 'correct') ?? pool[0] ?? TASKS[0]!;
}

export function wrongTasks(subject?: SubjectId) {
  const pool = subject ? tasksBySubject(subject) : TASKS;
  return pool.filter((task) => taskStatus(task.id) === 'wrong');
}

export function nextTopic(subject: SubjectId) {
  const stats = SUBJECTS.find((item) => item.id === subject);
  if (!stats) return null;
  return (
    stats.topicsList.find((topic) => {
      const t = topicStats(subject, topic.title);
      return t.solved < t.total;
    }) ?? null
  );
}

/* ───────────── даты и активность ───────────── */

const pad = (value: number): string => String(value).padStart(2, '0');

export const dayKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const startOfDay = (date = new Date()): Date => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

type DayActivity = { key: string; date: Date; label: string; minutes: number; tasks: number; seconds: number };

const activityByDay = (): Map<string, { seconds: number; tasks: number }> => {
  const map = new Map<string, { seconds: number; tasks: number }>();
  for (const attempt of progress.attempts) {
    const key = dayKey(new Date(attempt.at));
    const entry = map.get(key) ?? { seconds: 0, tasks: 0 };
    entry.seconds += attempt.seconds;
    entry.tasks += 1;
    map.set(key, entry);
  }
  return map;
};

const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function recentDays(count = 7): DayActivity[] {
  const map = activityByDay();
  const today = startOfDay();
  const days: DayActivity[] = [];

  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const key = dayKey(date);
    const entry = map.get(key);
    const seconds = entry?.seconds ?? 0;
    days.push({
      key,
      date,
      label: WEEKDAYS[date.getDay()] ?? '',
      minutes: seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0,
      tasks: entry?.tasks ?? 0,
      seconds,
    });
  }

  return days;
}

export function currentStreak(): number {
  const active = new Set(progress.attempts.map((attempt) => dayKey(new Date(attempt.at))));
  if (active.size === 0) return 0;

  const cursor = startOfDay();
  if (!active.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);

  let count = 0;
  while (active.has(dayKey(cursor)) && count < 3650) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function bestStreak(): number {
  const keys = [...new Set(progress.attempts.map((attempt) => dayKey(new Date(attempt.at))))].sort();
  let best = 0;
  let run = 0;
  let previous: Date | null = null;

  for (const key of keys) {
    const date = new Date(`${key}T00:00:00`);
    if (previous) {
      const diff = Math.round((date.getTime() - previous.getTime()) / 86_400_000);
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    previous = date;
  }

  return best;
}

export function heatmap(days = 56): { key: string; level: number; tasks: number }[] {
  const map = activityByDay();
  const today = startOfDay();
  const cells: { key: string; level: number; tasks: number }[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const key = dayKey(date);
    const tasks = map.get(key)?.tasks ?? 0;
    const level = tasks === 0 ? 0 : tasks <= 2 ? 1 : tasks <= 5 ? 2 : tasks <= 9 ? 3 : 4;
    cells.push({ key, level, tasks });
  }

  return cells;
}

/* ───────────── достижения и рекорды ───────────── */

export type Achievement = {
  id: string;
  title: string;
  text: string;
  done: boolean;
  progress: string;
};

export function achievements(): Achievement[] {
  const overall = overallStats();
  const streak = currentStreak();

  return [
    {
      id: 'first',
      title: 'Первый шаг',
      text: 'Решить первое задание',
      done: overall.attempts > 0,
      progress: overall.attempts > 0 ? 'готово' : '0 / 1',
    },
    {
      id: 'ten',
      title: 'Десятка',
      text: '10 заданий решено верно',
      done: overall.solved >= 10,
      progress: `${Math.min(overall.solved, 10)} / 10`,
    },
    {
      id: 'sniper',
      title: 'Снайпер',
      text: 'Точность 80% на 10 попытках',
      done: overall.attempts >= 10 && overall.accuracy >= 80,
      progress: `${overall.accuracy}% · ${Math.min(overall.attempts, 10)} / 10`,
    },
    {
      id: 'streak',
      title: 'Три дня',
      text: 'Заниматься три дня подряд',
      done: streak >= 3,
      progress: `${Math.min(streak, 3)} / 3`,
    },
    {
      id: 'half',
      title: 'Половина пути',
      text: 'Закрыть 50% банка заданий',
      done: overall.percent >= 50,
      progress: `${overall.percent}%`,
    },
    {
      id: 'all',
      title: 'Весь банк',
      text: 'Решить все задания верно',
      done: overall.solved === overall.total && overall.total > 0,
      progress: `${overall.solved} / ${overall.total}`,
    },
  ];
}

export type Records = {
  bestDayTasks: number;
  bestDayMinutes: number;
  bestDaySeconds: number;
  bestStreak: number;
  totalMinutes: number;
  totalSeconds: number;
  bestAccuracy: number;
};

export function records(): Records {
  const map = activityByDay();
  let bestDayTasks = 0;
  let bestDayMinutes = 0;
  let bestDaySeconds = 0;
  for (const entry of map.values()) {
    bestDayTasks = Math.max(bestDayTasks, entry.tasks);
    bestDayMinutes = Math.max(bestDayMinutes, Math.round(entry.seconds / 60));
    bestDaySeconds = Math.max(bestDaySeconds, entry.seconds);
  }

  const overall = overallStats();
  return {
    bestDayTasks,
    bestDayMinutes,
    bestDaySeconds,
    bestStreak: bestStreak(),
    totalMinutes: overall.minutes,
    totalSeconds: overall.seconds,
    bestAccuracy: overall.accuracy,
  };
}

export function resetProgress(): void {
  progress.attempts = [];
  persist();
}
