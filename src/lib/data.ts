export type SubjectId = 'math' | 'physics' | 'cs';

export type Topic = {
  title: string;
  module: string;
  tasks: number;
  theory: number;
  progress: number;
  level: 'База' | 'Средний' | 'Профи';
};

export type Subject = {
  id: SubjectId;
  name: string;
  short: string;
  tagline: string;
  description: string;
  accent: string;
  accentSoft: string;
  ink: string;
  scene: 'mathDesk' | 'physicsApple' | 'csCode';
  character: 'math' | 'physics' | 'cs';
  tasks: string;
  students: string;
  avg: string;
  topics: string;
  exam: string;
  days: number;
  topicsList: Topic[];
  skills: string[];
};

export const SUBJECTS: Subject[] = [
  {
    id: 'math',
    name: 'Математика',
    short: 'Матем',
    tagline: 'От «я гуманитарий» до уверенной профильной сотки',
    description:
      'Профильная математика без зубрёжки: разбираем логику каждого номера, собираем формулы в шпаргалки и набиваем руку на реальных задачах ЕГЭ.',
    accent: '#c8f53c',
    accentSoft: 'rgba(200,245,60,0.12)',
    ink: '#0a0c04',
    scene: 'mathDesk',
    character: 'math',
    tasks: '640+',
    students: '8 400',
    avg: '78',
    topics: '24 темы',
    exam: 'Профиль · 3 ч 55 мин',
    days: 192,
    topicsList: [
      { title: 'Числа, дроби и проценты', module: 'Алгебра', tasks: 42, theory: 18, progress: 100, level: 'База' },
      { title: 'Линейные и квадратные уравнения', module: 'Алгебра', tasks: 56, theory: 24, progress: 86, level: 'База' },
      { title: 'Неравенства и системы', module: 'Алгебра', tasks: 48, theory: 22, progress: 64, level: 'Средний' },
      { title: 'Логарифмы и степени', module: 'Алгебра', tasks: 38, theory: 26, progress: 41, level: 'Средний' },
      { title: 'Тригонометрия', module: 'Алгебра', tasks: 62, theory: 34, progress: 28, level: 'Профи' },
      { title: 'Производная и графики', module: 'Матанализ', tasks: 44, theory: 30, progress: 12, level: 'Профи' },
      { title: 'Планиметрия: треугольники', module: 'Геометрия', tasks: 51, theory: 28, progress: 55, level: 'Средний' },
      { title: 'Стереометрия: тела вращения', module: 'Геометрия', tasks: 36, theory: 24, progress: 0, level: 'Профи' },
      { title: 'Вероятность и статистика', module: 'Вероятность', tasks: 40, theory: 16, progress: 73, level: 'База' },
      { title: 'Экономические задачи', module: 'Прикладное', tasks: 28, theory: 22, progress: 9, level: 'Профи' },
      { title: 'Параметры', module: 'Профиль', tasks: 32, theory: 40, progress: 0, level: 'Профи' },
      { title: 'Теория чисел', module: 'Профиль', tasks: 26, theory: 26, progress: 0, level: 'Профи' },
    ],
    skills: ['Формулы', 'Графики', 'Геометрия', 'Вероятность', 'Параметры'],
  },
  {
    id: 'physics',
    name: 'Физика',
    short: 'Физика',
    tagline: 'Понять физику, а не выучить 40 формул',
    description:
      'Каждая тема — от бытового примера до задачи ЕГЭ. Схемы, опыты и объяснения человеческим языком: почему яблоко падает, а спутник не падает.',
    accent: '#4fd8ff',
    accentSoft: 'rgba(79,216,255,0.12)',
    ink: '#04121a',
    scene: 'physicsApple',
    character: 'physics',
    tasks: '480+',
    students: '3 900',
    avg: '74',
    topics: '21 тема',
    exam: '3 ч 55 мин · 26 заданий',
    days: 192,
    topicsList: [
      { title: 'Кинематика', module: 'Механика', tasks: 44, theory: 26, progress: 100, level: 'База' },
      { title: 'Динамика и силы', module: 'Механика', tasks: 52, theory: 30, progress: 82, level: 'Средний' },
      { title: 'Законы сохранения', module: 'Механика', tasks: 38, theory: 24, progress: 67, level: 'Средний' },
      { title: 'Статика и гидростатика', module: 'Механика', tasks: 30, theory: 18, progress: 45, level: 'База' },
      { title: 'Молекулярная физика', module: 'МКТ', tasks: 36, theory: 28, progress: 34, level: 'Средний' },
      { title: 'Термодинамика', module: 'МКТ', tasks: 42, theory: 30, progress: 21, level: 'Профи' },
      { title: 'Электростатика', module: 'Электричество', tasks: 40, theory: 26, progress: 58, level: 'Средний' },
      { title: 'Постоянный ток', module: 'Электричество', tasks: 46, theory: 22, progress: 39, level: 'Средний' },
      { title: 'Магнитное поле', module: 'Электричество', tasks: 34, theory: 28, progress: 15, level: 'Профи' },
      { title: 'Оптика', module: 'Оптика', tasks: 32, theory: 24, progress: 8, level: 'Средний' },
      { title: 'Квантовая физика', module: 'Кванты', tasks: 26, theory: 22, progress: 0, level: 'Профи' },
      { title: 'Астрономия в ЕГЭ', module: 'Кванты', tasks: 18, theory: 12, progress: 0, level: 'База' },
    ],
    skills: ['Механика', 'МКТ', 'Электричество', 'Оптика', 'Кванты'],
  },
  {
    id: 'cs',
    name: 'Информатика',
    short: 'Информатика',
    tagline: 'Код, логика и алгоритмы без скучных лекций',
    description:
      'От систем счисления до динамического программирования. Тренажёр проверяет не только ответ, но и ход решения, а задачи можно решать прямо в браузере.',
    accent: '#ff5c7a',
    accentSoft: 'rgba(255,92,122,0.12)',
    ink: '#1a060c',
    scene: 'csCode',
    character: 'cs',
    tasks: '520+',
    students: '5 100',
    avg: '81',
    topics: '19 тем',
    exam: '3 ч 55 мин · 27 заданий',
    days: 192,
    topicsList: [
      { title: 'Системы счисления', module: 'База', tasks: 36, theory: 14, progress: 100, level: 'База' },
      { title: 'Алгебра логики', module: 'База', tasks: 42, theory: 22, progress: 91, level: 'Средний' },
      { title: 'Моделирование и таблицы', module: 'База', tasks: 28, theory: 16, progress: 76, level: 'База' },
      { title: 'Кодирование информации', module: 'База', tasks: 34, theory: 18, progress: 58, level: 'Средний' },
      { title: 'Анализ алгоритмов', module: 'Алгоритмы', tasks: 48, theory: 26, progress: 43, level: 'Средний' },
      { title: 'Программирование: циклы', module: 'Код', tasks: 52, theory: 30, progress: 61, level: 'Средний' },
      { title: 'Рекурсия', module: 'Код', tasks: 30, theory: 24, progress: 32, level: 'Профи' },
      { title: 'Структуры данных', module: 'Код', tasks: 38, theory: 28, progress: 18, level: 'Профи' },
      { title: 'Графы и пути', module: 'Алгоритмы', tasks: 34, theory: 30, progress: 11, level: 'Профи' },
      { title: 'Динамическое программирование', module: 'Алгоритмы', tasks: 40, theory: 34, progress: 0, level: 'Профи' },
      { title: 'Разбор реальных вариантов', module: 'Практика', tasks: 60, theory: 10, progress: 4, level: 'Профи' },
    ],
    skills: ['Логика', 'Python', 'Графы', 'ДП', 'Оптимизация'],
  },
];

export const subjectById = (id: string): Subject | undefined =>
  SUBJECTS.find((s) => s.id === id);

export const FAQ = [
  {
    q: 'Сайт правда бесплатный?',
    a: 'Да. Все темы, теория, тренажёр и пробники доступны без подписки и без рекламы. Мы не прячем половину задач за оплатой и не просим карту для регистрации.',
  },
  {
    q: 'Нужно ли устанавливать что-то?',
    a: 'Нет. Соткино работает в браузере на компьютере, планшете и телефоне. Прогресс сохраняется в аккаунте, поэтому можно начать на уроке, а продолжить дома.',
  },
  {
    q: 'Подойдёт ли, если я готовлюсь с нуля?',
    a: 'Да. Каждая тема начинается с короткой теории «на пальцах» и простых задач. Дальше сложность растёт постепенно, а тренажёр сам подсказывает, что подтянуть.',
  },
  {
    q: 'Чем вы отличаетесь от репетитора?',
    a: 'Репетитор объясняет вживую и держит за руку. Соткино даёт структуру, мгновенную проверку и бесконечную практику. Идеально, если нужен системный тренажёр между занятиями или вместо них.',
  },
  {
    q: 'Можно ли решать варианты ЕГЭ целиком?',
    a: 'Да, в разделе «Пробники» есть полные варианты с таймером, бланками и разбором. После решения видно, какие номера просели и что повторить.',
  },
  {
    q: 'Что со стикменами?',
    a: 'Стикмены — твои спутники. Они реагируют на правильные ответы, растут вместе с серией дней и иногда подсказывают формулы. Их можно перекрашивать и одевать — тоже бесплатно.',
  },
];

export const REVIEWS = [
  {
    name: 'Аня',
    grade: '11 класс',
    subject: 'Математика',
    text: 'Готовилась к профилю с нуля. За 4 месяца дошла до 76. Больше всего помогло то, что после ошибки сразу видно, где именно я тупанула, а не просто «неверно».',
    score: '+34',
    color: '#c8f53c',
  },
  {
    name: 'Марк',
    grade: '11 класс',
    subject: 'Информатика',
    text: 'Сидел на другом сайте с вечными «купи курс». Тут открыл тренажёр и просто начал решать. Задачи на графы наконец-то щёлкнули.',
    score: '91',
    color: '#ff5c7a',
  },
  {
    name: 'Даша',
    grade: '10 класс',
    subject: 'Физика',
    text: 'Физика казалась магией. Тут объясняют через обычные вещи: почему автобус тормозит, почему лёд скользит. Стикмен с яблоком — отдельная любовь.',
    score: '+28',
    color: '#4fd8ff',
  },
];

export const TRAINER_TASKS = [
  {
    id: 1,
    exam: 'ЕГЭ · Математика · Профиль',
    number: 'Задание 6',
    topic: 'Уравнения',
    difficulty: 'Средний',
    minutes: 4,
    question: 'Решите уравнение\n\nlog₂(x − 3) = 4',
    options: ['11', '13', '19', '16'],
    answer: 2,
    hint: 'Вспомни определение логарифма: log₂ a = b ⇔ a = 2ᵇ. Не забудь про ОДЗ.',
    solution: [
      'По определению логарифма: x − 3 = 2⁴.',
      '2⁴ = 16, значит x − 3 = 16.',
      'x = 19. Проверяем ОДЗ: 19 − 3 = 16 > 0 — подходит.',
    ],
    formula: 'logₐ b = c ⇔ b = aᶜ',
  },
  {
    id: 2,
    exam: 'ЕГЭ · Физика',
    number: 'Задание 12',
    topic: 'Электричество',
    difficulty: 'Средний',
    minutes: 5,
    question:
      'Два резистора сопротивлением 6 Ом и 3 Ом соединены параллельно. Чему равно общее сопротивление участка?',
    options: ['9 Ом', '2 Ом', '4,5 Ом', '1,5 Ом'],
    answer: 1,
    hint: 'При параллельном соединении складываются проводимости: 1/R = 1/R₁ + 1/R₂.',
    solution: [
      '1/R = 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2.',
      'R = 2 Ом.',
      'Проверка: общее сопротивление параллельного участка всегда меньше самого маленького из резисторов.',
    ],
    formula: '1/R = 1/R₁ + 1/R₂',
  },
  {
    id: 3,
    exam: 'ЕГЭ · Информатика',
    number: 'Задание 5',
    topic: 'Алгоритмы',
    difficulty: 'Средний',
    minutes: 5,
    question:
      'На вход алгоритма подано число 13. Пока число не станет больше 20, алгоритм прибавляет 2, если число нечётное, и делит на 2, если чётное. Что получится на выходе?',
    options: ['21', '19', '17', '23'],
    answer: 0,
    hint: 'Выполняй шаги последовательно и следи за чётностью на каждом шаге.',
    solution: [
      '13 — нечётное: 13 + 2 = 15. Число ещё не больше 20.',
      '15 — нечётное: 15 + 2 = 17. Продолжаем.',
      '17 — нечётное: 17 + 2 = 19. Продолжаем.',
      '19 — нечётное: 19 + 2 = 21. 21 > 20 — выходим из цикла. Ответ: 21.',
    ],
    formula: 'n → n + 2 (нечёт) · n → n / 2 (чёт)',
  },
];

export const ACHIEVEMENTS = [
  { icon: '🔥', title: 'Серия 7 дней', text: 'Занимался неделю без пропусков', done: true, color: '#ff7a45' },
  { icon: '🎯', title: 'Снайпер', text: '10 верных ответов подряд', done: true, color: '#c8f53c' },
  { icon: '🧠', title: 'Теоретик', text: 'Прочитал 20 статей', done: true, color: '#8b6bff' },
  { icon: '🚀', title: 'Ракета', text: 'Решил пробник за 3 часа', done: false, color: '#4fd8ff' },
  { icon: '💯', title: 'Сотка', text: 'Набрал 100 на пробнике', done: false, color: '#ffd24a' },
  { icon: '🦉', title: 'Полуночник', text: 'Позанимался после 23:00', done: false, color: '#ff5c7a' },
];

export const LEADERBOARD = [
  { place: 1, name: 'misha_dev', score: 2840, streak: 34, color: '#ffd24a' },
  { place: 2, name: 'anya_math', score: 2710, streak: 28, color: '#c8f53c' },
  { place: 3, name: 'nikita.f', score: 2605, streak: 21, color: '#4fd8ff' },
  { place: 4, name: 'you', score: 2480, streak: 12, color: '#c8f53c', me: true },
  { place: 5, name: 'lena_phys', score: 2390, streak: 19, color: '#8b6bff' },
];

export const WEEK = [
  { day: 'Пн', minutes: 42, tasks: 18 },
  { day: 'Вт', minutes: 28, tasks: 12 },
  { day: 'Ср', minutes: 65, tasks: 26 },
  { day: 'Чт', minutes: 51, tasks: 22 },
  { day: 'Пт', minutes: 34, tasks: 15 },
  { day: 'Сб', minutes: 78, tasks: 31 },
  { day: 'Вс', minutes: 46, tasks: 19 },
];

export const DAILY_PLAN = [
  { title: 'Повторить логарифмы', meta: 'Теория · 12 мин', done: true, color: '#c8f53c' },
  { title: '10 задач на уравнения', meta: 'Тренажёр · 18 мин', done: true, color: '#4fd8ff' },
  { title: 'Разобрать ошибки пробника', meta: 'Работа над ошибками · 15 мин', done: false, color: '#ff5c7a' },
  { title: 'Мини-пробник по геометрии', meta: 'Пробник · 25 мин', done: false, color: '#8b6bff' },
];
