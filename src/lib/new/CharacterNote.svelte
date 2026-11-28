<script lang="ts">
  import Character from './Character.svelte';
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
      <div class="figure">
        <Character pose="wave" animated={false} label="Персонаж Соткино машет рукой" />
        <span class="caption sn-mono">ваш проводник</span>
      </div>

      <div class="quote-wrap">
        <span class="sn-label">поддержка</span>
        <blockquote>{phrase}</blockquote>
        <div class="bottom">
          <p>Персонаж появляется редко — и никогда не перекрывает задания или пробный экзамен.</p>
          <button class="hide" onclick={() => setMascot(false)}>Скрыть сообщения</button>
        </div>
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
    padding: clamp(58px, 8vw, 104px) 0;
    border-top: 1px solid var(--sn-grid);
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    overflow: hidden;
  }

  .support::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(218, 217, 211, 0.55) 1px, transparent 1px),
      linear-gradient(90deg, rgba(218, 217, 211, 0.55) 1px, transparent 1px);
    background-size: 32px 32px;
    mask-image: linear-gradient(90deg, #000, transparent 70%);
    pointer-events: none;
  }

  .support-grid {
    position: relative;
    display: grid;
    grid-template-columns: 220px 1fr;
    align-items: center;
    gap: clamp(28px, 6vw, 80px);
  }

  .figure {
    position: relative;
    align-self: end;
    max-width: 220px;
    margin-bottom: -18px;
  }

  .caption {
    display: block;
    margin-top: 8px;
    text-align: center;
    color: var(--sn-dim);
    font-size: 10px;
  }

  blockquote {
    max-width: 880px;
    margin: 20px 0 30px;
    font-family: var(--sn-display);
    font-size: clamp(30px, 4.6vw, 62px);
    font-weight: 800;
    line-height: 1.02;
    letter-spacing: -0.055em;
  }

  .bottom {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    max-width: 760px;
    padding-top: 20px;
    border-top: 1px solid var(--sn-grid-strong);
  }

  .bottom p {
    max-width: 510px;
    font-size: 13px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .hide {
    flex: none;
    padding: 0 0 3px;
    border: 0;
    border-bottom: 1px solid var(--sn-ink);
    background: none;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
  }

  .hide:hover {
    color: var(--sn-orange-ink);
    border-color: var(--sn-orange);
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

  @media (max-width: 800px) {
    .support-grid {
      grid-template-columns: 120px 1fr;
      gap: 22px;
    }

    .figure {
      max-width: 120px;
      margin-bottom: 0;
    }

    .bottom {
      flex-direction: column;
      align-items: flex-start;
      gap: 14px;
    }
  }

  @media (max-width: 560px) {
    .support-grid {
      grid-template-columns: 1fr;
    }

    .figure {
      max-width: 108px;
      margin-bottom: -6px;
    }

    blockquote {
      margin: 16px 0 24px;
    }
  }
</style>
