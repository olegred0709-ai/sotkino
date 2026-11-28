<script lang="ts">
  import { subjectById, type Subject } from '../lib/data';
  import { href } from '../lib/router.svelte';
  import Reveal from '../lib/new/Reveal.svelte';
  import Button from '../lib/new/Button.svelte';
  import Ring from '../lib/new/Ring.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import SubjectScene from '../lib/new/SubjectScene.svelte';

  let { id }: { id: 'math' | 'physics' | 'cs' } = $props();

  const subject = $derived(subjectById(id) as Subject);
  let filter = $state('Все');
  const modules = $derived(['Все', ...new Set(subject.topicsList.map((t) => t.module))]);
  const topics = $derived(
    filter === 'Все' ? subject.topicsList : subject.topicsList.filter((t) => t.module === filter),
  );
  const done = $derived(subject.topicsList.filter((t) => t.progress === 100).length);
  const avgProgress = $derived(
    Math.round(subject.topicsList.reduce((sum, t) => sum + t.progress, 0) / subject.topicsList.length),
  );

  const formulas: Record<string, string[]> = {
    math: ['sin²α + cos²α = 1', 'logₐ(xy) = logₐx + logₐy', 'x = (−b ± √D) / 2a', 'S = ½ab·sin γ'],
    physics: ['F = ma', 'p = mv', 'U = IR', 'E = mc²', 'S = v₀t + at²/2'],
    cs: ['N = 2ⁱ', 'O(n log n)', 'A ∧ B = ¬(¬A ∨ ¬B)', 'F(n) = F(n−1) + F(n−2)'],
  };

  const plan = [
    { day: 'Сегодня', title: 'Повторить формулы', meta: '10 мин', done: true },
    { day: 'Сегодня', title: 'Решить 10 задач', meta: '20 мин', done: false },
    { day: 'Завтра', title: 'Мини-пробник', meta: '35 мин', done: false },
    { day: 'Суббота', title: 'Разбор ошибок', meta: '15 мин', done: false },
  ];

  const nextTopic = $derived(
    subject.topicsList.find((t) => t.progress < 100 && t.progress > 0)?.title ?? 'первую тему',
  );
</script>

<svelte:head>
  <title>{subject.name} — Соткино</title>
  <meta name="description" content={`Бесплатная подготовка к ЕГЭ по предмету «${subject.name}»: ${subject.topics}, теория и тренажёр.`} />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs items={[{ label: 'Главная', href: href('/') }, { label: subject.name }]} />

      <div class="hero-grid">
        <div class="copy">
          <p class="sn-label">{subject.exam}</p>
          <h1>{subject.name}</h1>
          <p class="tagline">{subject.tagline}</p>
          <p class="lead">{subject.description}</p>

          <div class="actions">
            <Button arrow onclick={() => (location.hash = '#/trainer')}>Начать подготовку</Button>
            <Button variant="ghost" onclick={() => (location.hash = `#/theory/${id}`)}>Смотреть теорию</Button>
          </div>

          <div class="stats">
            <div><strong>{subject.tasks}</strong><span>заданий</span></div>
            <div><strong>{subject.topics}</strong><span>в программе</span></div>
            <div><strong>{subject.avg}</strong><span>средний балл</span></div>
            <div><strong>{subject.students}</strong><span>учеников</span></div>
          </div>
        </div>

        <div class="art">
          <div class="art-head">
            <span class="sn-mono">science / {id}</span>
            <span class="sn-mono">01 — 04</span>
          </div>
          <div class="graphic-wrap">
            <SubjectScene id={id} active label={`Иллюстрация: ${subject.name}`} />
          </div>
          <div class="art-foot">
            <Ring value={avgProgress} size={58} />
            <div>
              <strong>Программа освоена на {avgProgress}%</strong>
              <p>{done} из {subject.topicsList.length} тем закрыто полностью</p>
            </div>
            <span class="sn-mono">{subject.exam.split(' · ')[0]}</span>
          </div>
        </div>
      </div>

      <div class="strip">
        <div><span class="sn-mono">до экзамена</span><strong>{subject.days} дней</strong></div>
        <div><span class="sn-mono">в день</span><strong>~45 минут</strong></div>
        <div><span class="sn-mono">темп</span><strong>1 тема / 2 дня</strong></div>
        <div><span class="sn-mono">следующая цель</span><strong>{nextTopic}</strong></div>
      </div>
    </div>
  </section>

  <section class="topics" id="topics">
    <div class="sn-container">
      <div class="section-head">
        <div>
          <span class="sn-label">Программа</span>
          <h2>Темы и прогресс</h2>
        </div>
        <p>Начните с того, что западает, или идите по порядку. Прогресс сохраняется автоматически.</p>
      </div>

      <div class="filters" role="group" aria-label="Фильтр по модулям">
        {#each modules as module (module)}
          <button class="chip" class:active={filter === module} onclick={() => (filter = module)}>
            {module}
            {#if module !== 'Все'}<span>{subject.topicsList.filter((t) => t.module === module).length}</span>{/if}
          </button>
        {/each}
        <span class="shown sn-mono">показано {topics.length}</span>
      </div>

      <div class="layout">
        <div class="topic-list">
          {#each topics as topic, i (topic.title)}
            <Reveal delay={Math.min(i * 35, 280)}>
              <a class="topic" href={href('/trainer')}>
                <Ring value={topic.progress} size={48} color={topic.progress === 100 ? 'var(--sn-ink)' : 'var(--sn-orange)'} />
                <div class="topic-main">
                  <div class="topic-top">
                    <span class="sn-mono">{topic.module}</span>
                    <span class="level" class:hard={topic.level === 'Профи'}>{topic.level}</span>
                  </div>
                  <h3>{topic.title}</h3>
                  <div class="topic-meta">
                    <span>{topic.tasks} задач</span>
                    <span>{topic.theory} мин теории</span>
                    <span class="status">
                      {topic.progress === 100 ? 'закрыто' : topic.progress > 0 ? 'в процессе' : 'не начато'}
                    </span>
                  </div>
                </div>
                <span class="topic-arrow" aria-hidden="true">→</span>
              </a>
            </Reveal>
          {/each}
        </div>

        <aside class="side">
          <div class="side-card plan-card">
            <div class="between">
              <h3>План на неделю</h3>
              <span class="sn-mono">2 / 4</span>
            </div>
            <div class="plan">
              {#each plan as item (item.title)}
                <div class="plan-row" class:done={item.done}>
                  <span class="check">{#if item.done}✓{/if}</span>
                  <div><strong>{item.title}</strong><span>{item.day} · {item.meta}</span></div>
                </div>
              {/each}
            </div>
            <Button size="sm" arrow onclick={() => (location.hash = '#/trainer')}>Продолжить план</Button>
          </div>

          <div class="side-card exam-card">
            <span class="sn-label">Пробник</span>
            <h3>Проверьте себя<br />на реальном варианте</h3>
            <p>Полный вариант ЕГЭ с таймером и разбором. Результат сразу.</p>
            <div class="exam-meta">
              <span>3 ч 55 мин</span>
              <span>18 заданий</span>
            </div>
            <Button size="sm" variant="ghost" onclick={() => (location.hash = '#/trainer')}>Запустить пробник</Button>
          </div>

          <div class="side-card tip">
            <span class="sn-mono">лайфхак</span>
            <p>После ошибки не переходите сразу дальше. Закройте разбор и решите похожую задачу — так навык закрепляется.</p>
          </div>
        </aside>
      </div>
    </div>
  </section>

  <section class="formula-section">
    <div class="sn-container">
      <div class="formula-panel">
        <div class="formula-copy">
          <span class="sn-label">Шпаргалка</span>
          <h2>Формулы, которые<br />точно пригодятся</h2>
          <p>Собрали главное в одном месте. Можно сохранить и повторять перед экзаменом.</p>
          <Button size="sm" variant="ghost" onclick={() => (location.hash = `#/theory/${id}`)}>Открыть конспекты</Button>
        </div>
        <div class="formula-list">
          {#each formulas[id] as formula, i (formula)}
            <div class="formula-row">
              <span class="mono">{formula}</span>
              <span class="sn-mono">0{i + 1}</span>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </section>

  <section class="cta-section">
    <div class="sn-container">
      <div class="cta">
        <div>
          <span class="sn-label">{subject.name}</span>
          <h2>Готовы начать?</h2>
          <p>Первая тема займёт 15 минут. Дальше — по накатанной.</p>
        </div>
        <Button size="lg" arrow onclick={() => (location.hash = '#/trainer')}>Поехали</Button>
      </div>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: 20px;
  }

  .hero {
    padding: 28px 0 0;
    border-bottom: 1px solid var(--sn-grid);
    background:
      linear-gradient(rgba(218, 217, 211, 0.5) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
    position: relative;
    overflow: hidden;
  }

  .hero::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: linear-gradient(90deg, rgba(218, 217, 211, 0.35) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none;
    mask-image: linear-gradient(180deg, #000, transparent 78%);
  }

  .hero :global(.sn-container) {
    position: relative;
    z-index: 1;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: clamp(28px, 4vw, 64px);
    align-items: center;
    padding: clamp(28px, 4vw, 48px) 0 clamp(30px, 4vw, 48px);
  }

  .copy h1 {
    margin: 14px 0 10px;
    font-size: clamp(56px, 8vw, 112px);
    line-height: 0.88;
    letter-spacing: -0.065em;
  }

  .tagline {
    margin-bottom: 16px;
    font-size: clamp(16px, 1.7vw, 21px);
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.02em;
    color: var(--sn-orange-ink);
  }

  .lead {
    max-width: 540px;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 26px;
  }

  .stats {
    display: flex;
    flex-wrap: wrap;
    margin-top: 34px;
    padding-top: 20px;
    border-top: 1px solid var(--sn-grid);
  }

  .stats > div {
    padding: 0 22px;
    border-left: 1px solid var(--sn-grid);
  }

  .stats > div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .stats strong {
    display: block;
    font-family: var(--sn-display);
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }

  .stats span {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .art {
    justify-self: end;
    width: min(100%, 560px);
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .art-head,
  .art-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    font-size: 10px;
    color: var(--sn-dim);
  }

  .art-head {
    border-bottom: 1px solid var(--sn-grid);
  }

  .graphic-wrap {
    height: 300px;
    padding: 8px 14px;
  }

  .art-foot {
    border-top: 1px solid var(--sn-grid);
    justify-content: flex-start;
  }

  .art-foot strong {
    display: block;
    font-size: 11px;
    font-weight: 600;
  }

  .art-foot p {
    margin-top: 2px;
    font-size: 10px;
    color: var(--sn-dim);
  }

  .art-foot > .sn-mono {
    margin-left: auto;
    color: var(--sn-dim);
  }

  .strip {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    border-top: 1px solid var(--sn-grid);
  }

  .strip div {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 16px 22px;
    border-left: 1px solid var(--sn-grid);
  }

  .strip div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .strip strong {
    font-size: 12.5px;
    font-weight: 600;
  }

  .strip .sn-mono {
    font-size: 10px;
    color: var(--sn-dim);
  }

  .topics {
    padding: clamp(56px, 8vw, 96px) 0;
  }

  .section-head {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    gap: 28px;
    align-items: end;
    margin-bottom: 30px;
  }

  .section-head h2 {
    margin-top: 12px;
    font-size: clamp(36px, 4.4vw, 58px);
  }

  .section-head > p {
    max-width: 390px;
    justify-self: end;
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 22px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    border: 1px solid var(--sn-grid);
    border-radius: 0;
    background: transparent;
    font-size: 11.5px;
    color: var(--sn-muted);
    cursor: pointer;
    transition: all 0.2s;
  }

  .chip span {
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
  }

  .chip:hover {
    border-color: var(--sn-ink);
    color: var(--sn-ink);
  }

  .chip.active {
    background: var(--sn-ink);
    border-color: var(--sn-ink);
    color: var(--sn-paper);
  }

  .chip.active span {
    color: var(--sn-paper);
  }

  .shown {
    margin-left: auto;
    font-size: 10px;
    color: var(--sn-dim);
  }

  .layout {
    display: grid;
    grid-template-columns: 1fr 310px;
    gap: 26px;
    align-items: start;
  }

  .topic-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .topic {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    border: 1px solid var(--sn-grid);
    background: transparent;
    color: var(--sn-ink);
    transition:
      background 0.2s,
      border-color 0.2s,
      transform 0.25s var(--sn-ease);
  }

  .topic:hover {
    border-color: var(--sn-ink);
    background: var(--sn-white);
    transform: translateX(3px);
  }

  .topic-main {
    flex: 1;
    min-width: 0;
  }

  .topic-top {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 3px;
  }

  .topic-top .sn-mono {
    font-size: 10px;
    color: var(--sn-orange-ink);
  }

  .level {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .level.hard {
    color: var(--sn-orange-ink);
  }

  .topic h3 {
    margin-bottom: 4px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .topic-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 11px;
    color: var(--sn-dim);
  }

  .status {
    color: var(--sn-orange-ink);
  }

  .topic-arrow {
    font-size: 16px;
    color: var(--sn-dim);
    transition: transform 0.25s var(--sn-ease), color 0.2s;
  }

  .topic:hover .topic-arrow {
    transform: translateX(4px);
    color: var(--sn-orange-ink);
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .side-card {
    padding: 18px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .side-card h3 {
    font-size: 16px;
    letter-spacing: -0.03em;
  }

  .side-card .between .sn-mono {
    font-size: 10px;
    color: var(--sn-orange-ink);
  }

  .plan {
    margin: 14px 0;
  }

  .plan-row {
    display: flex;
    gap: 9px;
    padding: 8px 0;
    border-bottom: 1px dashed var(--sn-grid);
  }

  .plan-row:last-child {
    border-bottom: 0;
  }

  .check {
    display: grid;
    place-items: center;
    width: 17px;
    height: 17px;
    flex: none;
    margin-top: 1px;
    border: 1px solid var(--sn-grid-strong);
    font-size: 10px;
  }

  .plan-row.done .check {
    background: var(--sn-ink);
    border-color: var(--sn-ink);
    color: var(--sn-paper);
  }

  .plan-row strong {
    display: block;
    font-size: 11.5px;
    font-weight: 500;
  }

  .plan-row.done strong {
    color: var(--sn-dim);
    text-decoration: line-through;
  }

  .plan-row span {
    font-size: 10px;
    color: var(--sn-dim);
  }

  .exam-card h3 {
    margin: 10px 0 8px;
    font-size: 18px;
    line-height: 1.15;
  }

  .exam-card p {
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .exam-meta {
    display: flex;
    gap: 12px;
    margin: 12px 0;
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .tip {
    border-left: 2px solid var(--sn-orange);
  }

  .tip p {
    margin-top: 7px;
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .formula-section {
    padding-bottom: clamp(48px, 7vw, 80px);
  }

  .formula-panel {
    display: grid;
    grid-template-columns: 0.8fr 1.2fr;
    gap: clamp(24px, 4vw, 56px);
    align-items: center;
    padding: clamp(24px, 4vw, 44px);
    border: 1px solid var(--sn-ink);
    background: var(--sn-white);
  }

  .formula-copy h2 {
    margin: 12px 0 12px;
    font-size: clamp(26px, 3vw, 40px);
  }

  .formula-copy p {
    margin-bottom: 18px;
    font-size: 12.5px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .formula-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .formula-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--sn-grid);
    transition: background 0.2s;
  }

  .formula-row:last-child {
    border-bottom: 0;
  }

  .formula-row:hover {
    background: var(--sn-paper);
  }

  .formula-row .mono {
    font-family: var(--sn-mono);
    font-size: 13px;
    color: var(--sn-ink);
  }

  .formula-row .sn-mono {
    font-size: 10px;
    color: var(--sn-dim);
  }

  .cta-section {
    padding-bottom: clamp(40px, 6vw, 70px);
  }

  .cta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: clamp(24px, 4vw, 44px);
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.4) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
  }

  .cta h2 {
    margin: 12px 0 6px;
    font-size: clamp(30px, 4vw, 48px);
  }

  .cta p {
    font-size: 13px;
    color: var(--sn-muted);
  }

  @media (max-width: 1000px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .art {
      justify-self: start;
      width: min(100%, 560px);
    }

    .layout {
      grid-template-columns: 1fr;
    }

    .side {
      position: static;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .tip {
      grid-column: 1 / -1;
    }

    .strip {
      grid-template-columns: 1fr 1fr;
    }

    .strip div:nth-child(3) {
      border-left: 0;
      padding-left: 0;
    }
  }

  @media (max-width: 760px) {
    .copy h1 {
      font-size: clamp(52px, 14vw, 82px);
    }

    .stats > div {
      padding: 0 14px;
    }

    .stats strong {
      font-size: 18px;
    }

    .section-head {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .section-head > p {
      justify-self: start;
    }

    .graphic-wrap {
      height: 250px;
    }

    .side {
      grid-template-columns: 1fr;
    }

    .formula-panel {
      grid-template-columns: 1fr;
    }

    .cta {
      flex-direction: column;
      align-items: flex-start;
    }

    .topic h3 {
      white-space: normal;
    }
  }

  @media (max-width: 480px) {
    .hero {
      padding-top: 18px;
    }

    .stats {
      gap: 12px 0;
    }

    .stats > div {
      padding: 0 10px;
    }

    .strip {
      grid-template-columns: 1fr;
    }

    .strip div {
      border-left: 0;
      padding-left: 0;
      border-top: 1px solid var(--sn-grid);
    }

    .strip div:first-child {
      border-top: 0;
    }

    .actions {
      flex-direction: column;
    }

    .actions :global(.sn-btn) {
      width: 100%;
    }
  }
</style>
