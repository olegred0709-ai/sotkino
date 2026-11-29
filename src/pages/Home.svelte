<script lang="ts">
  import HeroScene from '../lib/new/HeroScene.svelte';
  import SceneMotionToggle from '../lib/new/SceneMotionToggle.svelte';
  import SubjectCard from '../lib/new/SubjectCard.svelte';
  import CharacterNote from '../lib/new/CharacterNote.svelte';
  import Button from '../lib/new/Button.svelte';
  import { showHomeSection } from '../lib/router.svelte';
  import { href } from '../lib/router.svelte';
  import { HOME_SUBJECTS } from '../lib/new/subjects';
  import { FAQ, SUBJECTS } from '../lib/data';
  import { TOTAL_TASKS } from '../lib/learning/tasks';

  let { onvariant }: { onvariant: () => void } = $props();

  const topicCount = SUBJECTS.reduce((sum, subject) => sum + subject.topicsList.length, 0);

  const tools = [
    { title: 'Банк задач', text: 'Все номера ЕГЭ с ответами и решением.', href: '/bank', tag: `${TOTAL_TASKS} задач` },
    { title: 'Бесконечная доска', text: 'Черновик без границ: рисуйте и решайте.', href: '/board', tag: '3 доски' },
    { title: 'Конспекты', text: 'Формулы и схемы в одном месте.', href: '/notes', tag: '6 постеров' },
    { title: 'Тренажёр', text: 'Задачи с проверкой и разбором.', href: '/trainer', tag: 'без таймера' },
  ];
</script>

<svelte:head>
  <title>Соткино — Понимай. Решай. Поступай.</title>
  <meta name="description" content="Соткино — бесплатная подготовка к ЕГЭ. Теория, банк задач, пробники и бесконечная доска." />
</svelte:head>

<section class="hero" aria-labelledby="hero-title">
  <div class="sn-container hero-grid">
    <div class="copy">
      <p class="kicker">Подготовка к ЕГЭ 2027</p>
      <h1 id="hero-title">
        <span>Понимай<i>.</i></span>
        <span>Решай<i>.</i></span>
        <span>Поступай<i>.</i></span>
      </h1>
      <p class="lead">Короткая теория, задания с разбором и пробники. Готовься в своём темпе, бесплатно и без рекламы.</p>
      <div class="actions">
        <Button variant="accent" arrow onclick={() => showHomeSection('subjects')}>Выбрать предмет</Button>
        <a class="link-btn" href={href('/bank')}>Банк задач</a>
      </div>
    </div>

    <figure class="art">
      <div class="illustration"><HeroScene /></div>
      <figcaption>Один оборот колеса — одна длина окружности</figcaption>
    </figure>
  </div>
</section>

<section class="facts" aria-label="Платформа в цифрах">
  <div class="sn-container facts-grid">
    <div><strong>{TOTAL_TASKS}</strong><span>задач с разбором</span></div>
    <div><strong>{topicCount}</strong><span>тем программы</span></div>
    <div><strong>{SUBJECTS.length}</strong><span>предмета</span></div>
    <div><strong>0 ₽</strong><span>без подписки и рекламы</span></div>
  </div>
</section>

<section class="subjects" id="subjects" aria-labelledby="subjects-title">
  <div class="sn-container">
    <div class="section-head">
      <div>
        <h2 id="subjects-title" tabindex="-1">Предметы</h2>
        <p>Выберите предмет — внутри темы, вебинары и домашки.</p>
      </div>
      <SceneMotionToggle />
    </div>
    <div class="subject-grid">
      {#each HOME_SUBJECTS as subject (subject.id)}
        <SubjectCard {subject} />
      {/each}
    </div>
  </div>
</section>

<section class="exam" aria-labelledby="exam-title">
  <div class="sn-container">
    <div class="exam-band">
      <div>
        <p class="sn-label">пробник</p>
        <h2 id="exam-title">Пробный экзамен</h2>
        <p>Полный вариант с таймером и разбором. Проверьте себя до настоящего экзамена.</p>
      </div>
      <button type="button" class="exam-btn" onclick={onvariant}>
        <span>Начать пробный экзамен</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </div>
</section>

<section class="tools" aria-labelledby="tools-title">
  <div class="sn-container">
    <div class="section-head">
      <div>
        <h2 id="tools-title">Что внутри</h2>
      </div>
    </div>
    <div class="tools-grid">
      {#each tools as tool (tool.title)}
        <a class="tool" href={href(tool.href)}>
          <span class="tool-tag">{tool.tag}</span>
          <strong>{tool.title}</strong>
          <span>{tool.text}</span>
          <span class="tool-go">Открыть →</span>
        </a>
      {/each}
    </div>
  </div>
</section>

<section class="faq" id="faq" aria-labelledby="faq-title">
  <div class="sn-container faq-grid">
    <div class="faq-copy">
      <span class="sn-label">поддержка</span>
      <h2 id="faq-title" tabindex="-1">Частые вопросы</h2>
      <p>Коротко о том, как всё устроено.</p>
    </div>
    <div class="faq-list">
      {#each FAQ as item, i (item.q)}
        <details class="qa" open={i === 0}>
          <summary>{item.q}<span aria-hidden="true">+</span></summary>
          <p>{item.a}</p>
        </details>
      {/each}
    </div>
  </div>
</section>

<CharacterNote />

<style>
  .hero {
    padding: clamp(38px, 5vw, 78px) 0 clamp(42px, 5.6vw, 86px);
    border-bottom: 1px solid var(--sn-grid);
    overflow-x: clip;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.06fr);
    align-items: center;
    gap: clamp(24px, 5vw, 80px);
  }

  .kicker {
    color: var(--sn-orange-ink);
    font-size: 14px;
    font-weight: 650;
  }

  h1 {
    margin: 22px 0;
    font-size: clamp(54px, 6.7vw, 94px);
    line-height: 1.02;
    font-weight: 700;
    letter-spacing: -0.055em;
  }

  h1 span {
    display: block;
  }

  h1 i {
    color: var(--sn-orange);
    font-style: normal;
  }

  .lead {
    max-width: 38ch;
    color: var(--sn-muted);
    font-size: clamp(16px, 1.6vw, 20px);
    line-height: 1.55;
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 22px;
    margin-top: 28px;
  }

  .link-btn {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    color: var(--sn-ink);
    font-size: 14px;
    font-weight: 600;
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 5px;
  }

  .link-btn:hover {
    text-decoration-color: currentColor;
  }

  .art {
    position: relative;
    overflow: visible;
    border: 0;
    background: none;
  }

  .illustration {
    padding: 0;
    background: none;
    transform: scale(1.12);
    transform-origin: 50% 100%;
  }

  .art figcaption {
    position: relative;
    margin-top: 10px;
    padding: 12px 0 0;
    border-top: 1px solid var(--sn-grid);
    color: var(--sn-muted);
    font-size: 13px;
  }

  .facts {
    border-bottom: 1px solid var(--sn-grid);
  }

  .facts-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .facts-grid > div {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 18px 24px;
    border-left: 1px solid var(--sn-grid);
  }

  .facts-grid > div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .facts-grid strong {
    font-family: var(--sn-display);
    font-size: clamp(22px, 2.4vw, 30px);
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  .facts-grid span {
    font-family: var(--sn-mono);
    font-size: 10.5px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .subjects,
  .tools,
  .faq {
    padding: clamp(42px, 6vw, 78px) 0;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px 24px;
    margin-bottom: 24px;
  }

  .section-head p {
    margin-top: 8px;
    color: var(--sn-muted);
  }

  h2 {
    font-size: clamp(32px, 4vw, 52px);
    text-wrap: balance;
  }

  .subject-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(14px, 1.6vw, 22px);
  }

  .exam {
    padding-bottom: clamp(42px, 6vw, 78px);
  }

  .exam-band {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32px;
    padding: clamp(24px, 3.6vw, 44px);
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.4) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
  }

  .exam-band h2 {
    margin: 8px 0;
    font-size: clamp(28px, 3.6vw, 44px);
  }

  .exam-band p:not(.sn-label) {
    max-width: 44ch;
    color: var(--sn-muted);
    font-size: 14px;
    line-height: 1.5;
  }

  .exam-btn {
    display: flex;
    align-items: center;
    gap: 28px;
    padding: clamp(20px, 2.6vw, 30px) clamp(24px, 3vw, 40px);
    border: 0;
    background: var(--sn-orange);
    color: #fff;
    font-family: var(--sn-display);
    font-size: clamp(18px, 2vw, 24px);
    font-weight: 800;
    letter-spacing: -0.02em;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s var(--sn-ease);
  }

  .exam-btn:hover {
    background: var(--sn-orange-ink);
    transform: translateY(-2px);
  }

  .tools-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .tool {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 18px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition: border-color 0.2s, transform 0.2s var(--sn-ease);
  }

  .tool:hover {
    border-color: var(--sn-orange-ink);
    transform: translateY(-1px);
  }

  .tool-tag {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .tool strong {
    font-size: 17px;
    letter-spacing: -0.02em;
  }

  .tool span:not(.tool-tag) {
    color: var(--sn-muted);
    font-size: 13px;
    line-height: 1.45;
  }

  .tool-go {
    margin-top: auto;
    padding-top: 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--sn-orange-ink);
  }

  .faq {
    border-top: 1px solid var(--sn-grid);
  }

  .faq-grid {
    display: grid;
    grid-template-columns: 0.8fr 1.2fr;
    gap: clamp(24px, 4vw, 64px);
    align-items: start;
  }

  .faq-copy h2 {
    margin: 10px 0;
  }

  .faq-copy p {
    color: var(--sn-muted);
  }

  .faq-list {
    border-top: 1px solid var(--sn-grid-strong);
  }

  .qa {
    border-bottom: 1px solid var(--sn-grid);
  }

  .qa summary {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 0;
    list-style: none;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }

  .qa summary::-webkit-details-marker {
    display: none;
  }

  .qa summary span {
    flex: none;
    font-family: var(--sn-mono);
    color: var(--sn-orange-ink);
    transition: transform 0.2s;
  }

  .qa[open] summary span {
    transform: rotate(45deg);
  }

  .qa p {
    max-width: 64ch;
    padding: 0 0 14px;
    font-size: var(--sn-small);
    line-height: 1.6;
    color: var(--sn-muted);
  }

  @media (max-width: 900px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .tools-grid {
      grid-template-columns: 1fr 1fr;
    }

    .faq-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 760px) {
    .art {
      width: min(100%, 520px);
    }

    .illustration {
      transform: scale(1.04);
    }

    .facts-grid,
    .subject-grid {
      grid-template-columns: 1fr;
    }

    .facts-grid > div {
      padding: 14px 0;
      border-left: 0;
      border-top: 1px solid var(--sn-grid);
    }

    .facts-grid > div:first-child {
      border-top: 0;
    }

    .exam-band {
      flex-direction: column;
      align-items: flex-start;
    }

    .exam-btn {
      width: 100%;
      justify-content: space-between;
    }

    .tools-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 450px) {
    h1 {
      font-size: clamp(43px, 12.8vw, 56px);
      margin-block: 16px;
    }

    .actions {
      align-items: flex-start;
      flex-direction: column;
      gap: 4px;
      margin-top: 20px;
    }
  }
</style>
