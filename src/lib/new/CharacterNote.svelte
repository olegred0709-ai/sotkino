<script lang="ts">
  import { subjectMotion } from './subject-motion.svelte';
  import LaptopWorker from './LaptopWorker.svelte';
  import { mascot, setMascot } from './mascot.svelte';

  const phrases = [
    'Мы с вами. У вас всё получится!',
    'Большие результаты начинаются с маленьких шагов.',
    'Ошибаться — часть обучения.',
    'Сложное становится понятным.',
    'Ещё немного — и всё получится.',
    'Отличная работа!',
  ];

  let phrase = $state(phrases[0]!);

  $effect(() => {
    const index = new Date().getDate() % phrases.length;
    phrase = phrases[index]!;
  });
</script>

<section class="support" id="support" aria-label="Поддержка">
  <div class="sn-container support-grid">
    {#if mascot.enabled}
      <div class="figure" class:still={subjectMotion.paused}>
        <LaptopWorker label="Персонаж Соткино сидит за ноутбуком и усердно печатает" />
      </div>

      <div class="quote-wrap">
        <span class="sn-label">поддержка</span>
        <blockquote>{phrase}</blockquote>
        <button class="hide" onclick={() => setMascot(false)}>Скрыть сообщения</button>
      </div>
    {:else}
      <div class="off">
        <span class="sn-label">поддержка</span>
        <p>Сообщения персонажа выключены. Включите их, если захочется немного поддержки.</p>
        <button class="hide on" onclick={() => setMascot(true)}>Включить сообщения</button>
      </div>
    {/if}
  </div>
</section>

<style>
  .support {
    position: relative;
    padding: clamp(32px, 5vw, 60px) 0;
    border-top: 1px solid var(--sn-grid);
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    overflow: hidden;
    scroll-margin-top: calc(var(--sn-header) + 16px);
  }

  .support-grid {
    position: relative;
    display: grid;
    grid-template-columns: minmax(210px, 320px) minmax(0, 1fr);
    align-items: center;
    gap: clamp(28px, 6vw, 80px);
  }

  .figure {
    position: relative;
    width: 100%;
    max-width: 320px;
    padding: 10px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  blockquote {
    max-width: 880px;
    margin: 10px 0 14px;
    font-family: var(--sn-display);
    font-size: clamp(24px, 3vw, 38px);
    font-weight: 800;
    line-height: 1.02;
    letter-spacing: -0.055em;
  }

  .figure.still :global(.sn-laptop-worker *) {
    animation: none !important;
    transform: none !important;
  }

  .hide {
    flex: none;
    min-height: 44px;
    padding: 0;
    border: 0;
    text-decoration: underline;
    text-underline-offset: 4px;
    background: none;
    font-size: var(--sn-small);
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
  }

  .hide:hover {
    color: var(--sn-orange-ink);
  }

  .off {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    max-width: 620px;
  }

  .off p {
    font-size: 18px;
    line-height: 1.5;
    color: var(--sn-muted);
  }

  @media (max-width: 680px) {
    .support-grid {
      grid-template-columns: 1fr;
      gap: 18px;
    }

    .figure {
      max-width: 260px;
    }
  }
</style>
