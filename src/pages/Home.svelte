<script lang="ts">
  import HeroScene from '../lib/new/HeroScene.svelte';
  import SceneMotionToggle from '../lib/new/SceneMotionToggle.svelte';
  import SubjectCard from '../lib/new/SubjectCard.svelte';
  import CharacterNote from '../lib/new/CharacterNote.svelte';
  import Button from '../lib/new/Button.svelte';
  import { showHomeSection } from '../lib/router.svelte';
  import { HOME_SUBJECTS } from '../lib/new/subjects';

  let { onvariant }: { onvariant: () => void } = $props();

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

<CharacterNote />

<style>
  .hero {
    padding: clamp(38px, 5vw, 78px) 0 clamp(42px, 5.6vw, 86px);
    border-bottom: 1px solid var(--sn-grid);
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
    background-color: var(--sn-paper-2);
    border: 1px solid var(--sn-grid);
    border-radius: var(--sn-radius);
    overflow: hidden;
  }

  .illustration {
    padding: clamp(10px, 2vw, 24px);
    background: var(--sn-white);
  }

  .art figcaption {
    padding: 12px 20px;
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
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: clamp(12px, 1.25vw, 18px);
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

  @media (max-width: 760px) {
    .hero-grid {
      grid-template-columns: 1fr;
      gap: 28px;
    }

    .art {
      width: min(100%, 520px);
    }

    .section-head {
      gap: 4px 16px;
      margin-bottom: 18px;
    }

    .subject-grid,
    .method-grid {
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
