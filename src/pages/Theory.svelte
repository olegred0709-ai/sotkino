<script lang="ts">
  import { onMount } from 'svelte';
  import { subjectById, TRAINER_TASKS, type Subject } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import Icon from '../lib/components/Icon.svelte';
  import TaskWidget from '../lib/new/TaskWidget.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import Character from '../lib/new/Character.svelte';
  import MathGraphic from '../lib/new/MathGraphic.svelte';
  import PhysicsGraphic from '../lib/new/PhysicsGraphic.svelte';
  import InformaticsGraphic from '../lib/new/InformaticsGraphic.svelte';

  let { id }: { id: 'math' | 'physics' | 'cs' } = $props();

  const subject = $derived(subjectById(id) as Subject);

  const articles = {
    math: {
      kicker: 'Математика · Алгебра',
      title: 'Логарифмы: как перестать их бояться',
      intro:
        'Логарифм выглядит как заклинание, но на самом деле это просто вопрос: «в какую степень возвести основание, чтобы получить число?». Разбираемся за девять минут.',
      read: '9 мин',
      level: 'Средний',
      author: 'Команда Соткино',
      updated: 'обновлено вчера',
      sections: [
        {
          id: 'what',
          h: 'Что такое логарифм',
          p: [
            'Запись logₐ b = c читается так: «в какую степень нужно возвести a, чтобы получить b?». Ответ — c.',
            'Например, log₂ 8 = 3, потому что 2³ = 8. И всё. Никакой магии.',
          ],
          formula: 'logₐ b = c  ⇔  aᶜ = b,   a > 0, a ≠ 1, b > 0',
        },
        {
          id: 'rules',
          h: 'Три правила, которые решают 80% задач',
          p: ['Эти свойства работают при положительных a, b и c, где a ≠ 1:'],
          list: [
            'logₐ(xy) = logₐx + logₐy — логарифм произведения.',
            'logₐ(x/y) = logₐx − logₐy — логарифм частного.',
            'logₐ xⁿ = n · logₐx — степень выносится вперёд.',
          ],
          note: 'Отдельно запомни: logₐ a = 1 и logₐ 1 = 0. Это экономит время на пробнике.',
        },
        {
          id: 'example',
          h: 'Разбираем задачу',
          p: ['Решим уравнение log₂(x − 3) = 4. Сначала — ОДЗ: x − 3 > 0, значит x > 3.'],
          steps: [
            'По определению логарифма: x − 3 = 2⁴.',
            'Считаем степень: 2⁴ = 16.',
            'Получаем x − 3 = 16, откуда x = 19.',
            'Проверяем ОДЗ: 19 > 3 — корень подходит.',
          ],
          finish: 'Ответ: 19. Одна строка определения — и задача решена.',
        },
        {
          id: 'mistakes',
          h: 'Где обычно ошибаются',
          list: [
            'Забывают ОДЗ и оставляют корень, при котором выражение под логарифмом отрицательное.',
            'Путают logₐ(x + y) с logₐx + logₐy — так делать нельзя.',
            'Считают 2⁴ как 8 или 16 — да, банально, но на экзамене это стоит баллов.',
          ],
        },
        {
          id: 'check',
          h: 'Проверь себя',
          p: ['Одна задача — ровно в формате ЕГЭ. Не подглядывай в разбор до ответа.'],
          task: 0,
        },
      ],
    },
    physics: {
      kicker: 'Физика · Электричество',
      title: 'Закон Ома без магии',
      intro:
        'Почему лампочка не сгорает, а телефон заряжается? Всё начинается с трёх величин: напряжения, тока и сопротивления. Разберёмся, как они связаны.',
      read: '7 мин',
      level: 'База',
      author: 'Команда Соткино',
      updated: 'обновлено 3 дня назад',
      sections: [
        {
          id: 'what',
          h: 'Три героя: U, I, R',
          p: [
            'Напряжение U — это «давление» электрического поля. Измеряется в вольтах (В).',
            'Сила тока I — сколько заряда проходит через проводник за секунду. Амперы (А).',
            'Сопротивление R — насколько проводник мешает току. Омы (Ом).',
          ],
          formula: 'I = U / R',
        },
        {
          id: 'rules',
          h: 'Как это работает на практике',
          p: [
            'Если увеличить напряжение, ток вырастет. Если увеличить сопротивление, ток упадёт. Всё линейно — пока проводник не нагреется слишком сильно.',
          ],
          list: [
            'U = I · R — удобно, когда ищешь напряжение.',
            'R = U / I — когда нужно сопротивление.',
            'Последовательное соединение: R = R₁ + R₂.',
            'Параллельное: 1/R = 1/R₁ + 1/R₂.',
          ],
          note: 'При параллельном соединении общее сопротивление всегда меньше самого маленького из резисторов. Это хорошая проверка ответа.',
        },
        {
          id: 'example',
          h: 'Разбираем задачу',
          p: ['Два резистора 6 Ом и 3 Ом соединены параллельно. Найдём общее сопротивление.'],
          steps: [
            'Запишем формулу: 1/R = 1/6 + 1/3.',
            'Приведём к общему знаменателю: 1/6 + 2/6 = 3/6 = 1/2.',
            'Перевернём: R = 2 Ом.',
            'Проверка: 2 Ом меньше 3 Ом — всё сходится.',
          ],
          finish: 'Ответ: 2 Ом. Такие задачи решаются за минуту, если помнить формулу.',
        },
        {
          id: 'mistakes',
          h: 'Где обычно ошибаются',
          list: [
            'Складывают сопротивления при параллельном соединении — так нельзя.',
            'Забывают перевести миллиамперы в амперы.',
            'Путают напряжение и силу тока в формуле.',
          ],
        },
        {
          id: 'check',
          h: 'Проверь себя',
          p: ['Задача на параллельное соединение — прямо как на экзамене.'],
          task: 1,
        },
      ],
    },
    cs: {
      kicker: 'Информатика · Алгоритмы',
      title: 'Рекурсия: функция, которая зовёт себя',
      intro:
        'Рекурсия кажется сложной, пока не увидишь в ней обычную матрёшку: задача разбирается на такую же, но меньше. Разберём на примерах и поймём, где она ломается.',
      read: '8 мин',
      level: 'Средний',
      author: 'Команда Соткино',
      updated: 'обновлено 5 дней назад',
      sections: [
        {
          id: 'what',
          h: 'Что такое рекурсия',
          p: [
            'Рекурсивная функция вызывает саму себя с более простым аргументом. Главное — должен быть базовый случай, где вызов прекращается.',
            'Пример: факториал. n! = n · (n − 1)!, а 0! = 1. Вот и вся идея.',
          ],
          formula: 'fact(n) = n · fact(n − 1),   fact(0) = 1',
        },
        {
          id: 'rules',
          h: 'Два обязательных условия',
          list: [
            'Базовый случай — когда функция перестаёт вызывать себя.',
            'Шаг к базовому случаю — аргумент должен уменьшаться (или приближаться к границе).',
          ],
          note: 'Если забыть базовый случай, программа упадёт с RecursionError. Это не «магия Python», а закончившаяся память стека.',
        },
        {
          id: 'example',
          h: 'Разбираем задачу',
          p: ['Посчитаем fact(3) по шагам.'],
          steps: [
            'fact(3) = 3 · fact(2).',
            'fact(2) = 2 · fact(1).',
            'fact(1) = 1 · fact(0).',
            'fact(0) = 1 — базовый случай. Возвращаемся: 1 → 1 → 2 → 6.',
          ],
          finish: 'Ответ: 6. Каждый вызов ждёт результата следующего — это и есть стек вызовов.',
        },
        {
          id: 'mistakes',
          h: 'Где обычно ошибаются',
          list: [
            'Забывают базовый случай — получают бесконечную рекурсию.',
            'Меняют аргумент в неправильную сторону и не доходят до базы.',
            'Считают, что рекурсия всегда медленнее цикла — не всегда, но стек стоит памяти.',
          ],
        },
        {
          id: 'check',
          h: 'Проверь себя',
          p: ['Задача на алгоритм — проверь, как ты читаешь условие.'],
          task: 2,
        },
      ],
    },
  } as const;

  const article = $derived(articles[id]);
  const task = $derived(TRAINER_TASKS[id === 'math' ? 0 : id === 'physics' ? 1 : 2]!);

  let progress = $state(0);
  let articleEl: HTMLElement;
  let copied = $state(false);

  function copyFormula(value: string): void {
    void navigator.clipboard?.writeText(value);
    copied = true;
    window.setTimeout(() => (copied = false), 1400);
  }

  onMount(() => {
    const onScroll = () => {
      if (!articleEl) return;
      const rect = articleEl.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.5;
      const passed = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.3));
      progress = total > 0 ? Math.round((passed / total) * 100) : 0;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  const scrollTo = (sectionId: string): void => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
</script>

<svelte:head>
  <title>{article.title} — Соткино</title>
  <meta name="description" content={article.intro} />
</svelte:head>

<div class="read-progress" style:width="{progress}%"></div>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs
        items={[
          { label: 'Главная', href: href('/') },
          { label: subject.name, href: href(`/${id}`) },
          { label: 'Теория' },
        ]}
      />

      <div class="hero-grid">
        <div class="hero-copy">
          <span class="sn-label">{article.kicker}</span>
          <h1>{article.title}</h1>
          <p class="intro">{article.intro}</p>
          <div class="meta">
            <span><Icon name="clock" size={13} /> {article.read}</span>
            <span><Icon name="chart" size={13} /> {article.level}</span>
            <span><Icon name="user" size={13} /> {article.author}</span>
            <span class="dim">{article.updated}</span>
          </div>
        </div>

        <div class="art">
          <div class="art-head"><span class="sn-mono">{id} / теория</span><span class="sn-mono">конспект</span></div>
          <div class="art-graphic">
            {#if id === 'math'}<MathGraphic active />
            {:else if id === 'physics'}<PhysicsGraphic active />
            {:else}<InformaticsGraphic active />{/if}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container layout">
      <article bind:this={articleEl}>
        {#each article.sections as section, i (section.id)}
          <section class="block" id={section.id}>
            <div class="block-head">
              <span class="sn-mono">0{i + 1}</span>
              <h2>{section.h}</h2>
            </div>

            {#if 'p' in section && section.p}
              {#each section.p as paragraph (paragraph)}
                <p class="p">{paragraph}</p>
              {/each}
            {/if}

            {#if 'formula' in section && section.formula}
              <div class="formula">
                <span class="mono">{section.formula}</span>
                <button
                  class="copy"
                  aria-label={copied ? 'Формула скопирована' : 'Скопировать формулу'}
                  onclick={() => copyFormula('formula' in section ? section.formula ?? '' : '')}
                >
                  <Icon name={copied ? 'check' : 'copy'} size={14} />
                </button>
              </div>
            {/if}

            {#if 'list' in section && section.list}
              <ul class="list">
                {#each section.list as item (item)}
                  <li><span></span>{item}</li>
                {/each}
              </ul>
            {/if}

            {#if 'note' in section && section.note}
              <div class="note">
                <span class="sn-mono">важно</span>
                <p>{section.note}</p>
              </div>
            {/if}

            {#if 'steps' in section && section.steps}
              <div class="steps">
                {#each section.steps as step, j (step)}
                  <div class="step"><span class="sn-mono">0{j + 1}</span><p>{step}</p></div>
                {/each}
                {#if 'finish' in section && section.finish}
                  <p class="finish">{section.finish}</p>
                {/if}
              </div>
            {/if}

            {#if 'task' in section}
              <div class="check-task">
                <TaskWidget task={task} />
              </div>
            {/if}
          </section>
        {/each}

        <div class="article-footer">
          <div>
            <span class="sn-label">тема закрыта?</span>
            <p>Закрепите её заданиями — тренажёр подберёт похожие.</p>
          </div>
          <Button arrow onclick={() => (location.hash = '#/trainer')}>К заданиям</Button>
        </div>
      </article>

      <aside class="side">
        <div class="toc">
          <div class="between"><h3>Содержание</h3><span class="sn-mono">{progress}%</span></div>
          <div class="toc-track"><span style:width="{progress}%"></span></div>
          <nav>
            {#each article.sections as section, i (section.id)}
              <button onclick={() => scrollTo(section.id)}><span class="sn-mono">0{i + 1}</span>{section.h}</button>
            {/each}
          </nav>
        </div>

        <div class="coach">
          <Character pose="wave" width={82} label="Персонаж Соткино" />
          <div>
            <strong>Не понял?</strong>
            <p>Перечитайте блок или напишите нам — объясним иначе.</p>
            <a href={href('/')}>Задать вопрос →</a>
          </div>
        </div>

        <div class="related">
          <h3>Другие конспекты</h3>
          {#each (['math', 'physics', 'cs'] as const).filter((s) => s !== id) as other (other)}
            <a href={href(`/theory/${other}`)}><span>{subjectById(other)?.name}</span><span>→</span></a>
          {/each}
        </div>

        <div class="side-cta">
          <span class="sn-mono">1 600+ заданий</span>
          <p>Бесплатно, с разбором и прогрессом.</p>
          <Button size="sm" onclick={() => (location.hash = '#/trainer')}>В тренажёр</Button>
        </div>
      </aside>
    </div>
  </section>
</div>

<style>
  .read-progress {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 70;
    height: 2px;
    background: var(--sn-orange);
    transition: width 0.15s linear;
  }

  .hero {
    padding: 26px 0 38px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.25fr 0.75fr;
    gap: clamp(24px, 4vw, 54px);
    align-items: center;
    margin-top: 26px;
  }

  .hero-copy h1 {
    max-width: 820px;
    margin: 12px 0 14px;
    font-size: clamp(34px, 4.5vw, 57px);
    line-height: 1.08;
  }

  .intro {
    max-width: 62ch;
    font-size: 17px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 20px;
    padding-top: 14px;
    border-top: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-muted);
  }

  .meta span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .meta .dim {
    color: var(--sn-dim);
  }

  .art {
    justify-self: end;
    width: min(100%, 400px);
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .art-head {
    display: flex;
    justify-content: space-between;
    padding: 10px 13px;
    border-bottom: 1px solid var(--sn-grid);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .art-graphic {
    height: 220px;
    padding: 10px;
  }

  .body {
    padding: 40px 0 30px;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: clamp(28px, 4vw, 60px);
    align-items: start;
  }

  .layout > article {
    min-width: 0;
  }

  .block {
    padding-bottom: 34px;
    margin-bottom: 34px;
    border-bottom: 1px solid var(--sn-grid);
    scroll-margin-top: 110px;
  }

  .block:last-of-type {
    border-bottom: 0;
  }

  .block-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 16px;
  }

  .block-head .sn-mono {
    color: var(--sn-ink);
    font-size: var(--sn-small);
  }

  .block h2 {
    font-size: clamp(26px, 2.8vw, 36px);
    line-height: 1;
  }

  .p {
    margin-bottom: 12px;
    max-width: 68ch;
    font-size: 17px;
    line-height: 1.65;
    color: var(--sn-ink-2);
  }

  .formula {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    min-width: 0;
    max-width: 100%;
    margin: 20px 0;
    padding: 16px 18px;
    border: 1px solid var(--sn-grid-strong);
    border-radius: var(--sn-radius);
    background: var(--sn-white);
    overflow-x: auto;
  }

  .formula .mono {
    font-family: var(--sn-mono);
    font-size: clamp(13px, 1.6vw, 17px);
    color: var(--sn-ink);
    white-space: nowrap;
  }

  .copy {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    flex: none;
    border: 1px solid var(--sn-grid);
    background: transparent;
    color: var(--sn-muted);
    cursor: pointer;
    transition: all 0.2s;
  }

  .copy:hover {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 18px 0;
    padding: 0;
    list-style: none;
  }

  .list li {
    display: flex;
    gap: 10px;
    font-size: 14px;
    line-height: 1.55;
    color: var(--sn-ink-2);
  }

  .list li span {
    width: 6px;
    height: 6px;
    flex: none;
    margin-top: 8px;
    background: var(--sn-orange);
  }

  .note {
    display: flex;
    gap: 14px;
    margin: 20px 0;
    padding: 14px 16px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
  }

  .note .sn-mono {
    flex: none;
    padding-top: 2px;
    color: var(--sn-ink);
    font-size: var(--sn-small);
  }

  .note p {
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .steps {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 18px;
  }

  .step {
    display: flex;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid var(--sn-grid);
  }

  .step .sn-mono {
    flex: none;
    color: var(--sn-dim);
    font-size: var(--sn-small);
    padding-top: 2px;
  }

  .step p {
    font-size: var(--sn-text);
    line-height: 1.5;
  }

  .finish {
    margin-top: 6px;
    padding: 12px 14px;
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-size: var(--sn-text);
  }

  .check-task {
    margin-top: 20px;
    padding: 20px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .article-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 20px;
    border: 1px solid var(--sn-ink);
  }

  .article-footer p {
    margin-top: 6px;
    font-size: var(--sn-text);
    color: var(--sn-muted);
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toc,
  .coach,
  .related,
  .side-cta {
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .toc h3,
  .related h3 {
    font-family: var(--sn-body);
    font-size: var(--sn-text);
    font-weight: 600;
  }

  .toc .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .toc-track {
    height: 2px;
    margin: 10px 0;
    background: var(--sn-grid);
  }

  .toc-track span {
    display: block;
    height: 100%;
    background: var(--sn-orange);
    transition: width 0.2s;
  }

  .toc nav {
    display: flex;
    flex-direction: column;
  }

  .toc button {
    display: flex;
    gap: 8px;
    padding: 6px 0;
    border: 0;
    background: none;
    text-align: left;
    font-size: var(--sn-small);
    line-height: 1.35;
    color: var(--sn-muted);
    cursor: pointer;
  }

  .toc button:hover {
    color: var(--sn-orange-ink);
  }

  .toc button .sn-mono {
    flex: none;
    font-size: var(--sn-small);
    color: var(--sn-dim);
    padding-top: 1px;
  }

  .coach {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding-bottom: 10px;
  }

  .coach :global(.sn-character) {
    width: 82px;
    height: auto;
    flex: none;
  }

  .coach > div {
    min-width: 0;
    flex: 1;
  }

  .coach strong {
    font-size: var(--sn-text);
  }

  .coach p {
    margin: 4px 0 6px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .coach a {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .related {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .related h3 {
    margin-bottom: 8px;
  }

  .related a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 0;
    border-top: 1px dashed var(--sn-grid);
    font-size: 11px;
    color: var(--sn-ink-2);
    transition: color 0.2s;
  }

  .related a:hover {
    color: var(--sn-orange-ink);
  }

  .side-cta .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .side-cta p {
    margin: 5px 0 10px;
    font-size: 11px;
    line-height: 1.45;
    color: var(--sn-muted);
  }

  @media (max-width: 1000px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .art {
      display: none;
    }

    .layout {
      grid-template-columns: 1fr;
    }

    .side {
      position: static;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .toc {
      grid-row: span 2;
    }
  }

  @media (max-width: 640px) {
    .body {
      padding-top: 28px;
    }

    .block {
      padding-bottom: 26px;
      margin-bottom: 26px;
    }

    .side {
      grid-template-columns: 1fr;
    }

    .toc {
      grid-row: auto;
    }

    .coach {
      flex-direction: column;
      align-items: flex-start;
    }

    .article-footer {
      flex-direction: column;
      align-items: flex-start;
    }

    .formula {
      flex-wrap: wrap;
    }

    .formula .mono {
      white-space: normal;
      font-size: var(--sn-text);
    }

    .copy {
      margin-left: auto;
    }
  }
</style>
