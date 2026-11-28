<script lang="ts">
  import HeroScene from '../lib/new/HeroScene.svelte';
  import SubjectCard from '../lib/new/SubjectCard.svelte';
  import CharacterNote from '../lib/new/CharacterNote.svelte';
  import Reveal from '../lib/new/Reveal.svelte';
  import Button from '../lib/new/Button.svelte';
  import { HOME_SUBJECTS } from '../lib/new/subjects';

  let { onvariant }: { onvariant: () => void } = $props();

  const toSubjects = (): void => {
    document.getElementById('subjects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const method = [
    {
      n: '01',
      title: 'Понять',
      text: 'Короткая теория и схемы без воды. Сначала объясняем смысл, потом — формулу.',
    },
    {
      n: '02',
      title: 'Решить',
      text: 'Задания ЕГЭ с проверкой и разбором каждой ошибки. Не «неверно», а «почему».',
    },
    {
      n: '03',
      title: 'Закрепить',
      text: 'Повторение по слабым темам и пробники с таймером. Спокойно, в своём темпе.',
    },
  ];
</script>

<svelte:head>
  <title>Соткино — Понимай. Решай. Поступай.</title>
  <meta
    name="description"
    content="Соткино — образовательная платформа для подготовки к ЕГЭ. Понятная теория, точные задания, спокойный ритм и поддержка."
  />
</svelte:head>

<div class="home">
  <section class="hero" aria-labelledby="hero-title">
      <div class="paper-grid" aria-hidden="true"></div>
      <div class="sn-container hero-grid">
        <div class="copy">
          <p class="kicker">
            <span class="kicker-line"></span>
            Подготовка к ЕГЭ · 2027
          </p>

          <h1 id="hero-title">
            <span class="line"><span style:--i="0">Понимай<i>.</i></span></span>
            <span class="line"><span style:--i="1">Решай<i>.</i></span></span>
            <span class="line"><span style:--i="2">Поступай<i>.</i></span></span>
          </h1>

          <p class="lead">
            Образовательная платформа, которая объясняет сложное простым языком.
            Теория, задания и пробники — в одном спокойном ритме.
          </p>

          <div class="actions">
            <Button size="lg" arrow onclick={toSubjects}>Начать подготовку</Button>
            <Button size="lg" variant="ghost" onclick={onvariant}>Войти по номеру варианта</Button>
          </div>

          <p class="note">Бесплатно. Без рекламы. Без обещаний сотки за неделю.</p>
        </div>

        <div class="art">
          <HeroScene />
        </div>
      </div>

      <div class="sn-container hero-foot">
        <span class="sn-mono">Соткино — учиться понимая</span>
        <span class="scroll-hint">
          <span class="sn-mono">листайте</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 4v15M6 13l6 6 6-6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </div>
    </section>

    <section class="subjects" id="subjects" aria-labelledby="subjects-title">
      <div class="sn-container">
        <div class="section-head">
          <div>
            <span class="sn-label">Предметы</span>
            <h2 id="subjects-title">Четыре науки.<br />Одна система.</h2>
          </div>
          <p>
            Начните с того, что ближе. Внутри — номера ЕГЭ, подтемы и задания
            с разбором. Без случайных материалов и лишних обещаний.
          </p>
        </div>

        <div class="subject-grid">
          {#each HOME_SUBJECTS as subject, i (subject.id)}
            <Reveal delay={i * 90}>
              <SubjectCard {subject} />
            </Reveal>
          {/each}
        </div>

        <div class="subjects-foot">
          <span class="sn-mono">04 направления · 79 тем · 1 600+ заданий</span>
          <a class="inline-link" href="#/cs">Информатика тоже доступна <span>→</span></a>
        </div>
      </div>
    </section>

    <section class="method" id="method" aria-labelledby="method-title">
      <div class="sn-container">
        <div class="method-head">
          <div>
            <span class="sn-label">Метод</span>
            <h2 id="method-title">Как устроена подготовка</h2>
          </div>
          <p>Никакой магии: понять, применить, закрепить. Так устроен каждый раздел — от первой темы до пробника.</p>
        </div>

        <div class="method-grid">
          {#each method as item, i (item.n)}
            <Reveal delay={i * 80}>
              <div class="method-item">
                <span class="m-number sn-mono">{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span class="m-line" aria-hidden="true"></span>
              </div>
            </Reveal>
          {/each}
        </div>

        <div class="method-note">
          <span class="sn-mono">принцип</span>
          <p>Ошибка — это данные, а не приговор. Поэтому разбор важнее оценки.</p>
        </div>
      </div>
    </section>

  <CharacterNote />
</div>

<style>
  .hero {
    position: relative;
    min-height: calc(100svh - var(--sn-header));
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: clamp(34px, 5vw, 64px) 0 20px;
    border-bottom: 1px solid var(--sn-grid);
    overflow: hidden;
  }

  .paper-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(218, 217, 211, 0.62) 1px, transparent 1px),
      linear-gradient(90deg, rgba(218, 217, 211, 0.62) 1px, transparent 1px);
    background-size: 32px 32px;
    mask-image: linear-gradient(180deg, #000 0%, rgba(0, 0, 0, 0.6) 64%, transparent 100%);
    pointer-events: none;
  }

  .hero-grid {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
    align-items: center;
    gap: clamp(18px, 3vw, 44px);
  }

  .copy {
    position: relative;
    z-index: 1;
    padding-top: 10px;
  }

  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-bottom: clamp(18px, 2.4vw, 32px);
    font-family: var(--sn-mono);
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--sn-muted);
    animation: fade-up 0.7s var(--sn-ease) both;
  }

  .kicker-line {
    width: 22px;
    height: 1px;
    background: var(--sn-orange);
  }

  h1 {
    font-size: clamp(62px, 8.6vw, 126px);
    line-height: 0.9;
    letter-spacing: -0.062em;
    font-weight: 900;
  }

  .line {
    display: block;
    overflow: hidden;
    padding-bottom: 0.045em;
  }

  .line > span {
    display: block;
    transform: translateY(110%);
    animation: line-in 0.95s var(--sn-ease) both;
    animation-delay: calc(80ms + var(--i) * 95ms);
  }

  h1 i {
    font-style: normal;
    color: var(--sn-orange);
  }

  .lead {
    max-width: 530px;
    margin-top: clamp(20px, 2.6vw, 32px);
    font-size: clamp(15px, 1.35vw, 18px);
    line-height: 1.55;
    color: var(--sn-muted);
    animation: fade-up 0.8s var(--sn-ease) 0.45s both;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: clamp(24px, 3vw, 36px);
    animation: fade-up 0.8s var(--sn-ease) 0.56s both;
  }

  .note {
    margin-top: 22px;
    font-size: 11px;
    color: var(--sn-dim);
    animation: fade-up 0.8s var(--sn-ease) 0.66s both;
  }

  .art {
    position: relative;
    z-index: 0;
    justify-self: end;
    width: min(100%, 640px);
    margin-right: -2%;
    animation: art-in 1.1s var(--sn-ease) 0.2s both;
  }

  .hero-foot {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-top: clamp(24px, 4vw, 48px);
    padding-top: 16px;
    border-top: 1px solid var(--sn-grid);
  }

  .hero-foot .sn-mono {
    font-size: 10px;
    color: var(--sn-dim);
  }

  .scroll-hint {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--sn-muted);
  }

  .scroll-hint .sn-mono {
    font-size: 10px;
    color: var(--sn-muted);
  }

  .subjects {
    padding: clamp(64px, 9vw, 120px) 0;
  }

  .section-head {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    align-items: end;
    gap: 32px;
    margin-bottom: clamp(34px, 5vw, 58px);
  }

  h2 {
    margin-top: 16px;
    font-size: clamp(38px, 5vw, 66px);
    line-height: 0.96;
    letter-spacing: -0.06em;
  }

  .section-head p {
    max-width: 410px;
    justify-self: end;
    padding-bottom: 6px;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .subject-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
  }

  .subjects-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-top: 26px;
    padding-top: 16px;
    border-top: 1px solid var(--sn-grid);
  }

  .subjects-foot .sn-mono {
    font-size: 10px;
    color: var(--sn-dim);
  }

  .inline-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: var(--sn-muted);
    transition: color 0.2s;
  }

  .inline-link span {
    color: var(--sn-orange);
    transition: transform 0.3s var(--sn-ease);
  }

  .inline-link:hover {
    color: var(--sn-ink);
  }

  .inline-link:hover span {
    transform: translateX(4px);
  }

  .method {
    padding: clamp(58px, 8vw, 96px) 0;
    background: var(--sn-white);
    border-top: 1px solid var(--sn-grid);
    border-bottom: 1px solid var(--sn-grid);
  }

  .method-head {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    align-items: end;
    gap: 28px;
    margin-bottom: clamp(30px, 4vw, 52px);
  }

  .method-head h2 {
    margin: 14px 0 0;
    font-size: clamp(30px, 3.6vw, 46px);
  }

  .method-head > p {
    max-width: 410px;
    justify-self: end;
    padding-bottom: 4px;
    font-size: 14px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .method-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0;
    border-top: 1px solid var(--sn-ink);
  }

  .method-grid :global(.sn-reveal) {
    height: 100%;
  }

  .method-item {
    position: relative;
    height: 100%;
    min-height: 250px;
    padding: 24px 30px 28px 0;
    border-right: 1px solid var(--sn-grid);
  }

  .method-item:nth-child(3n) {
    border-right: 0;
  }

  .m-number {
    display: block;
    margin-bottom: 56px;
    color: var(--sn-orange-ink);
    font-size: 10px;
  }

  .method-item h3 {
    margin-bottom: 12px;
    font-size: clamp(28px, 3vw, 40px);
    letter-spacing: -0.055em;
  }

  .method-item p {
    max-width: 290px;
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .m-line {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 0;
    height: 2px;
    background: var(--sn-orange);
    transition: width 0.6s var(--sn-ease);
  }

  .method-item:hover .m-line {
    width: 46px;
  }

  .method-note {
    display: flex;
    align-items: baseline;
    gap: 20px;
    margin-top: 34px;
    padding-top: 18px;
    border-top: 1px solid var(--sn-grid);
  }

  .method-note .sn-mono {
    flex: none;
    font-size: 10px;
    color: var(--sn-dim);
  }

  .method-note p {
    max-width: 760px;
    font-size: clamp(16px, 1.8vw, 21px);
    line-height: 1.45;
    letter-spacing: -0.02em;
  }

  @keyframes line-in {
    to { transform: translateY(0); }
  }

  @keyframes fade-up {
    from {
      opacity: 0;
      transform: translateY(14px);
    }
  }

  @keyframes art-in {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
  }

  @media (max-width: 1080px) {
    .hero-grid {
      grid-template-columns: 1fr 0.92fr;
    }

    h1 {
      font-size: clamp(58px, 8.4vw, 96px);
    }

    .art {
      width: min(100%, 540px);
      margin-right: -4%;
    }
  }

  @media (max-width: 880px) {
    .hero {
      min-height: auto;
      padding-top: 36px;
    }

    .hero-grid {
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .copy {
      position: relative;
      z-index: 1;
    }

    .lead {
      max-width: 580px;
    }

    .art {
      justify-self: center;
      width: min(100%, 620px);
      margin: -10px 0 0;
    }

    .hero-foot {
      margin-top: 12px;
    }

    .section-head {
      grid-template-columns: 1fr;
      align-items: start;
      gap: 18px;
    }

    .section-head p {
      justify-self: start;
    }

    .subject-grid {
      gap: 18px;
    }

    .method-grid {
      grid-template-columns: 1fr;
    }

    .method-item {
      min-height: auto;
      padding: 24px 0 28px;
      border-right: 0;
      border-bottom: 1px solid var(--sn-grid);
    }

    .method-item:last-child {
      border-bottom: 0;
    }

    .m-number {
      margin-bottom: 28px;
    }
  }

  @media (max-width: 760px) {
    .subject-grid {
      grid-template-columns: 1fr;
    }

    .subjects-foot {
      align-items: flex-start;
      flex-direction: column;
      gap: 8px;
    }

    .subjects-foot .sn-mono {
      line-height: 1.6;
    }
  }

  @media (max-width: 560px) {
    .hero {
      padding-top: 18px;
    }

    h1 {
      font-size: clamp(50px, 13.4vw, 74px);
    }

    .lead {
      margin-top: 16px;
    }

    .actions {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
      margin-top: 20px;
    }

    .actions :global(.sn-btn) {
      width: 100%;
      min-height: 50px;
    }

    .note {
      margin-top: 14px;
    }

    .art {
      width: min(100%, 350px);
      justify-self: center;
      margin-top: 0;
    }

    .hero-foot {
      display: none;
    }

    .section-head p {
      font-size: 13.5px;
    }

    .method-head {
      grid-template-columns: 1fr;
      align-items: start;
    }

    .method-head > p {
      justify-self: start;
    }

    .method-note {
      flex-direction: column;
      gap: 8px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .kicker,
    .lead,
    .actions,
    .note,
    .art,
    .line > span {
      animation: none;
      opacity: 1;
      transform: none;
    }
  }
</style>
