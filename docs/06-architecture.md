# 06. Техническая архитектура

## Сейчас: дизайн-прототип

```
Браузер
  ├─ Svelte 5 (runes)
  ├─ Vite 7 (dev / build)
  ├─ TypeScript
  ├─ CSS-дизайн-система (src/app.css)
  ├─ Hash-роутер (src/lib/router.svelte.ts)
  ├─ Демо-данные (src/lib/data.ts)
  └─ Canvas-стикмены (src/lib/stickman)
```

- Нет backend.
- Нет авторизации.
- Нет сохранения между перезагрузками (кроме статики).
- Данные зашиты в модули.
- Сборка — статические файлы в `dist/`.

Этого достаточно, чтобы:

- показать дизайн;
- проверить сценарии;
- протестировать анимации;
- собрать обратную связь;
- использовать как основу для продакшена.

## Новый слой дизайна

С 2026 года главная использует отдельный слой:

```
src/styles/new.css        токены --sn-*, типографика, сетка, утилиты
src/lib/new/              компоненты новой главной
src/pages/Home.svelte     новая главная
```

Старые страницы продолжают работать на `src/app.css` и
`src/lib/components/`. Это временное сосуществование, чтобы не потерять
функционал до утверждения следующих экранов.

Новый персонаж — SVG (`src/lib/new/Character.svelte`), старые canvas-сцены
из Duels остаются на внутренних страницах.

## Frontend

### Стек

| Слой | Выбор | Почему |
| --- | --- | --- |
| UI | Svelte 5 | Мало кода, быстрый рантайм, хорошие анимации |
| Сборка | Vite 7 | Быстрый dev, простой build |
| Язык | TypeScript | Контракты данных и меньше регрессий |
| Стили | CSS + токены | Полный контроль, нет лишнего рантайма |
| Шрифты | @fontsource | Локально, без внешних запросов |
| Иконки | inline SVG | Нет зависимости от иконочного пакета |
| Стикмены | Canvas 2D | Лёгкие сцены, один rAF на всё |

### Структура

```
src/
├─ main.ts                 # mount, шрифты, глобальные стили
├─ App.svelte              # каркас + выбор страницы по маршруту
├─ app.css                 # токены, утилиты, компонентные классы
├─ lib/
│  ├─ router.svelte.ts     # парсинг hash, навигация
│  ├─ data.ts              # предметы, темы, задачи, отзывы
│  ├─ components/
│  │  ├─ Header.svelte
│  │  ├─ Footer.svelte
│  │  ├─ Icon.svelte
│  │  ├─ Logo.svelte
│  │  ├─ SubjectCard.svelte
│  │  ├─ TaskWidget.svelte
│  │  ├─ ProgressRing.svelte
│  │  ├─ ActivityChart.svelte
│  │  ├─ Faq.svelte
│  │  ├─ Marquee.svelte
│  │  └─ Reveal.svelte
│  └─ stickman/
│     ├─ engine.ts         # скелет, позы, рисование (из Duels)
│     ├─ scenes.ts         # 40+ сцен (из Duels)
│     ├─ edu-scenes.ts     # сцены Соткино
│     ├─ Stage.svelte      # canvas + жизненный цикл
│     ├─ ticker.ts         # общий requestAnimationFrame
│     └─ types.ts          # типы образа
└─ pages/
   ├─ Home.svelte
   ├─ Subject.svelte
   ├─ Trainer.svelte
   ├─ Dashboard.svelte
   ├─ Theory.svelte
   └─ NotFound.svelte
```

### Состояние

Сейчас:

- локальное состояние компонентов (`$state`);
- глобальное — только маршрут (`nav`);
- данные — константы.

В продакшене:

- **серверное состояние** — TanStack Query или аналог;
- **клиентское** — Svelte stores / runes;
- **кэш** — IndexedDB для оффлайн-чтения теории и очереди ответов;
- **оптимистичные обновления** для прогресса.

### Роутинг

Прототип: hash.

```
#/            → Home
#/math        → Subject
#/trainer     → Trainer
#/dashboard   → Dashboard
#/theory/:id  → Theory
*             → NotFound
```

Продакшен: SvelteKit или React Router/Next — в зависимости от SEO-требований.
Приоритет — SSG/SSR для лендинга, предметов и теории.

### Стикмены

- `engine.ts` — скелет, позы, костюмы, реквизит.
- `scenes.ts` — сцены из Duels (приветствие, бой, победа, тренер и т.д.).
- `edu-scenes.ts` — новые сцены:
  - `mathDesk` — пишет решение на доске;
  - `physicsApple` — яблоко Ньютона;
  - `csCode` — программирует за ноутбуком;
  - `goal100` — поднимается к флагу «100».
- `Stage.svelte`:
  - ResizeObserver;
  - IntersectionObserver (пауза вне вьюпорта);
  - общий ticker;
  - static frame при `prefers-reduced-motion`.
- `ticker.ts` — один `requestAnimationFrame` на все сцены.

### Производительность

Сейчас:

- один rAF на все canvas;
- пауза вне вьюпорта;
- DPR ограничен 2;
- canvas перерисовывается только при необходимости (после конца сцены);
- шрифты локальные;
- CSS-анимации на transform/opacity.

Что улучшить:

- code-splitting по маршрутам;
- lazy-load сцен;
- preload только нужных weight-ов шрифта;
- вынести тяжёлые статьи в markdown/MDX;
- кэшировать формулы-спрайты;
- проверить bundle size и LCP.

### Доступность

- семантические заголовки;
- aria-label у иконок-кнопок;
- canvas с `role="img"` и описанием;
- фокус-стили;
- reduced motion;
- контраст;
- клавиатурная навигация.

### SEO (план)

- SSR/SSG для публичных страниц;
- title/description на каждый маршрут;
- Open Graph и Twitter Card;
- sitemap.xml;
- robots.txt;
- JSON-LD: `Course`, `FAQPage`, `Article`;
- чистые URL;
- канонические ссылки;
- микроразметка хлебных крошек.

## Backend (план)

### Роль

- хранить пользователей, прогресс, ответы;
- отдавать задачи и теорию;
- проверять ответы;
- считать статистику;
- поддерживать пробники;
- обеспечивать синхронизацию между устройствами.

### Варианты

1. **SvelteKit + PostgreSQL** — минимум зоопарка, SSR из коробки.
2. **Node/Fastify + PostgreSQL + Redis** — больше контроля.
3. **Supabase** — быстрый старт, auth и storage.
4. **Cloudflare Workers + D1/R2** — дешёвый edge-вариант.

Рекомендация для MVP: **SvelteKit + PostgreSQL (Drizzle/Prisma) + Redis
для сессий и rate limit**, деплой на Vercel/Fly.io.

### Схема данных (упрощённо)

```sql
users (
  id uuid pk,
  email citext unique,
  password_hash text,
  name text,
  created_at timestamptz,
  last_seen_at timestamptz,
  streak int default 0,
  last_active_date date
)

subjects (
  id text pk,          -- math, physics, cs
  title text,
  position int
)

topics (
  id uuid pk,
  subject_id text fk,
  module text,
  title text,
  slug text,
  level text,
  position int
)

tasks (
  id uuid pk,
  topic_id uuid fk,
  exam_number int,
  statement jsonb,
  options jsonb,
  answer_index smallint,
  hint text,
  solution jsonb,
  formula text,
  difficulty text,
  minutes int,
  version int,
  status text
)

attempts (
  id uuid pk,
  user_id uuid fk,
  task_id uuid fk,
  selected_index smallint,
  correct boolean,
  seconds int,
  created_at timestamptz
)

topic_progress (
  user_id uuid,
  topic_id uuid,
  solved int,
  correct int,
  percent int,
  updated_at timestamptz,
  primary key (user_id, topic_id)
)

theory (
  id uuid pk,
  topic_id uuid fk,
  title text,
  slug text,
  blocks jsonb,
  read_minutes int,
  version int,
  status text,
  updated_at timestamptz
)

exams (
  id uuid pk,
  subject_id text fk,
  title text,
  duration_minutes int,
  tasks jsonb,
  published boolean
)

exam_attempts (
  id uuid pk,
  user_id uuid fk,
  exam_id uuid fk,
  started_at timestamptz,
  finished_at timestamptz,
  score int,
  answers jsonb
)

achievements (
  id text pk,
  title text,
  description text,
  condition jsonb,
  icon text
)

user_achievements (
  user_id uuid,
  achievement_id text,
  unlocked_at timestamptz,
  primary key (user_id, achievement_id)
)
```

### API (черновик)

```
GET    /api/me
PATCH  /api/me
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout

GET    /api/subjects
GET    /api/subjects/:id
GET    /api/subjects/:id/topics
GET    /api/topics/:id

GET    /api/topics/:id/tasks?limit=10
GET    /api/tasks/:id
POST   /api/attempts
GET    /api/attempts?subject=math&from=...

GET    /api/theory/:slug
POST   /api/theory/:id/read

GET    /api/exams
POST   /api/exams/:id/start
POST   /api/exams/:id/finish
GET    /api/exams/:id/result

GET    /api/progress
GET    /api/achievements
GET    /api/leaderboard?period=week
```

Правила:

- ответы проверяются на сервере;
- правильный ответ не отдаётся до проверки;
- идемпотентность попыток по `attemptId`;
- rate limit на попытки и авторизацию;
- пагинация;
- кэш теории.

### Проверка ответа

```
POST /api/attempts
{ "taskId": "...", "selectedIndex": 2, "seconds": 42 }

→ 200
{
  "correct": true,
  "answerIndex": 2,
  "solution": [...],
  "formula": "...",
  "progress": { "topic": 41, "subject": 63 },
  "streak": 12
}
```

### Streak

- Считается по UTC+3 (Москва) или по часовому поясу пользователя.
- День засчитывается, если было ≥ 1 попытки.
- Пропуск сбрасывает серию, но не прогресс.
- Максимум одна серия на пользователя.

### Прогресс

- `topic_progress.percent` = доля уникальных правильно решённых задач
  или взвешенная метрика.
- Не уменьшается при ошибке — только растёт при новом правильном ответе.
- Пересчитывается при попытке, кэшируется.
- Сумма по темам = прогресс предмета.

### Синхронизация

- Клиент отправляет попытку сразу.
- При оффлайне — очередь в IndexedDB, повтор при восстановлении.
- Конфликты решаются по `attemptId` (идемпотентность).

## Auth

Для MVP:

- email + пароль (Argon2id);
- magic link как альтернатива;
- OAuth (Google/VK) — позже;
- сессия — httpOnly cookie;
- CSRF-защита;
- rate limit;
- подтверждение email.

Без пароля до первой пользы: гость решает задачи, прогресс хранится
локально; при регистрации — перенос прогресса.

## Аналитика

События:

- `page_view`;
- `subject_open`;
- `task_start`;
- `task_answer`;
- `task_check`;
- `hint_open`;
- `solution_view`;
- `next_task`;
- `theory_open`;
- `theory_read_50`;
- `exam_start`;
- `exam_finish`;
- `achievement_unlock`;
- `signup`;
- `streak_extend`.

Инструменты: Plausible/Umami (privacy-friendly) или PostHog.

Не собирать лишние персональные данные. Не отправлять тексты ответов
в аналитику.

## Деплой

### Прототип

Сейчас сайт опубликован на **GitHub Pages**:

- https://olegred0709-ai.github.io/sotkino/
- сборка: `vite build --base=/sotkino/`;
- публикация: ветка `gh-pages` репозитория `olegred0709-ai/sotkino`;
- `.nojekyll` отключает обработку Jekyll;
- hash-роутинг не требует rewrite.

Локальная сборка для обычного домена — без `--base`.

### Продакшен

- Vercel/Fly.io/Cloudflare;
- PostgreSQL managed (Neon/Supabase);
- Redis (Upstash);
- R2/S3 для картинок;
- CDN для статики;
- environment variables;
- миграции БД;
- preview-деплои на PR.

## Безопасность

- Валидация всех входных данных.
- Параметризованные запросы.
- CSP.
- Rate limit.
- Не хранить правильные ответы в клиенте.
- Не логировать email/пароли.
- Ограничить размер загружаемых файлов.
- Регулярные зависимости-аудиты.

## Тестирование

- Unit: утилиты, проверка задач, прогресс.
- Component: TaskWidget, фильтры, формы.
- E2E: Playwright — путь «лендинг → предмет → задача → разбор».
- Visual: скриншоты ключевых экранов.
- A11y: axe + ручная проверка.
- Performance: Lighthouse CI.

## Наблюдаемость

- Sentry для ошибок.
- Логи API.
- Метрики: p95 latency, error rate, DB connections.
- Алерты на падение ошибок и недоступность.

## Стоимость MVP (оценка)

| Статья | В месяц |
| --- | --- |
| Хостинг фронта | 0–20 $ |
| PostgreSQL | 0–25 $ |
| Redis | 0–10 $ |
| Домен | ~1 $ |
| Sentry | 0–26 $ |
| Итого | 0–80 $ |

Бесплатность продукта достигается за счёт дешёвой инфраструктуры,
открытого контента и отсутствия тяжёлого видео.
