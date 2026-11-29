<script lang="ts">
  import HeroScene from '../lib/new/HeroScene.svelte';
  import SceneMotionToggle from '../lib/new/SceneMotionToggle.svelte';
  import SubjectCard from '../lib/new/SubjectCard.svelte';
  import CharacterNote from '../lib/new/CharacterNote.svelte';
  import Button from '../lib/new/Button.svelte';
  import { showHomeSection } from '../lib/router.svelte';
  import { HOME_SUBJECTS } from '../lib/new/subjects';
  import { FAQ, SUBJECTS } from '../lib/data';
  import { TOTAL_TASKS } from '../lib/learning/tasks';

  let { onvariant }: { onvariant: () => void } = $props();

  const topicCount = SUBJECTS.reduce((sum, subject) => sum + subject.topicsList.length, 0);

  const method = [
    { title: 'Понять', text: 'Прочитай короткий конспект с формулами и примерами.' },
    { title: 'Решить', text: 'Выполни задания ЕГЭ и посмотри разбор ошибок.' },
    { title: 'Закрепить', text: 'Повтори сложные темы и проверь себя на пробнике.' },
  ];
</script>

<svelte:head>
  <title>Соткино — Понимай. Решай. Поступай.</title>
  <meta name="description" content="Соткино — бесплатная подготовка к ЕГЭ. Теория, задания с разбором и пробники." />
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
        <button class="variant" onclick={onvariant}>Войти по номеру варианта</button>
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
    <div><strong>{TOTAL_TASKS}</strong><span>заданий с разбором</span></div>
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
        <p>Выбери предмет, чтобы открыть темы, теорию и задания.</p>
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

<section class="method" id="method" aria-labelledby="method-title">
  <div class="sn-container">
    <h2 id="method-title" tabindex="-1">Как устроена подготовка</h2>
    <ol class="method-grid">
      {#each method as item (item.title)}
        <li>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </li>
      {/each}
    </ol>
  </div>
</section>

<section class="support" id="faq" aria-labelledby="support-title">
  <div class="sn-container support-grid">
    <div class="support-copy">
      <span class="sn-label">Поддержка</span>
      <h2 id="support-title" tabindex="-1">Частые вопросы</h2>
      <p>Коротко о том, как всё устроено. Если ответа нет — начни с тренажёра, там всё интерактивно.</p>
      <button class="support-link" onclick={onvariant}>Открыть вариант по номеру →</button>
    </div>

    <div class="faq">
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

  .lead,
  .section-head p,
  .method-grid p {
    color: var(--sn-muted);
  }

  .lead {
    max-width: 38ch;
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

  .variant {
    min-height: 44px;
    padding: 4px 0;
    border: 0;
    background: none;
    color: var(--sn-ink);
    font-size: 14px;
    font-weight: 600;
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 5px;
    cursor: pointer;
  }

  .variant:hover {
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

  .subjects,
  .method {
    padding: clamp(42px, 6vw, 84px) 0;
    scroll-margin-top: 8px;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px 24px;
    margin-bottom: 26px;
  }

  .section-head p {
    margin-top: 8px;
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

  .method {
    border-top: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .method-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 22px 38px;
    margin: 28px 0 0;
    padding: 0;
    list-style-position: inside;
  }

  .method-grid li {
    padding-top: 17px;
    border-top: 1px solid var(--sn-grid-strong);
  }

  .method-grid li::marker {
    color: var(--sn-orange-ink);
    font-weight: 650;
  }

  .method-grid h3 {
    display: inline;
    font-size: 22px;
  }

  .method-grid p {
    margin-top: 8px;
    max-width: 32ch;
  }

  .facts {
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .facts-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .facts-grid > div {
    padding: 18px 20px;
    border-left: 1px solid var(--sn-grid);
  }

  .facts-grid > div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .facts-grid strong {
    display: block;
    font-family: var(--sn-display);
    font-size: clamp(24px, 2.6vw, 34px);
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  .facts-grid span {
    display: block;
    margin-top: 6px;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.05em;
    color: var(--sn-dim);
  }

  .support {
    padding: clamp(42px, 6vw, 80px) 0;
    border-top: 1px solid var(--sn-grid);
  }

  .support-grid {
    display: grid;
    grid-template-columns: 0.85fr 1.15fr;
    gap: clamp(24px, 4vw, 64px);
    align-items: start;
  }

  .support-copy h2 {
    margin: 12px 0 10px;
    font-size: clamp(30px, 4vw, 48px);
  }

  .support-copy p {
    max-width: 38ch;
    color: var(--sn-muted);
  }

  .support-link {
    margin-top: 18px;
    padding: 0;
    border: 0;
    background: none;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
    cursor: pointer;
  }

  .support-link:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .faq {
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

  @media (max-width: 760px) {
    .hero-grid {
      grid-template-columns: 1fr;
      gap: 28px;
    }

    .art {
      width: min(100%, 520px);
    }

    .illustration {
      transform: scale(1.04);
    }

    .section-head {
      gap: 4px 16px;
      margin-bottom: 18px;
    }

    .subject-grid,
    .method-grid {
      grid-template-columns: 1fr;
    }

    .facts-grid {
      grid-template-columns: 1fr 1fr;
    }

    .facts-grid > div:nth-child(3) {
      padding-left: 0;
      border-left: 0;
    }

    .facts-grid > div:nth-child(-n + 2) {
      border-bottom: 1px solid var(--sn-grid);
    }

    .support-grid {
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
