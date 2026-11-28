<script lang="ts">
  import Button from '../lib/new/Button.svelte';
  import Character from '../lib/new/Character.svelte';
</script>

<svelte:head>
  <title>Страница не найдена — Соткино</title>
</svelte:head>

<section class="nf">
  <div class="sn-container grid">
    <div class="copy">
      <span class="sn-label">404</span>
      <h1>Такой страницы<br />нет.</h1>
      <p>Похоже, она потерялась между формулами. Вернись на главную — там всё на месте.</p>
      <div class="actions">
        <Button arrow onclick={() => (location.hash = '#/')}>На главную</Button>
        <a class="text-link" href="#/trainer">Тренажёр</a>
        <a class="text-link" href="#/theory">Теория</a>
        <a class="text-link" href="#/notes">Конспекты</a>
      </div>
    </div>
    <div class="art">
      <Character pose="think" height={420} label="Персонаж Соткино задумался" />
    </div>
  </div>
</section>

<style>
  .nf {
    min-height: calc(100svh - var(--sn-header) - 80px);
    display: flex;
    align-items: center;
    padding: 60px 0 90px;
    background:
      linear-gradient(rgba(218, 217, 211, 0.5) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
  }

  .grid {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    align-items: center;
    gap: 40px;
  }

  h1 {
    margin: 16px 0 18px;
    font-size: clamp(46px, 7vw, 88px);
    line-height: 1.08;
  }

  p {
    max-width: 420px;
    margin-bottom: 26px;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .art {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    height: 460px;
    overflow: hidden;
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 18px;
  }

  .text-link {
    padding: 8px 0;
    color: var(--sn-muted);
    font-size: var(--sn-small);
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 4px;
  }

  .text-link:hover {
    color: var(--sn-ink);
  }

  .art :global(.sn-character) {
    height: 420px;
    width: auto;
  }

  @media (max-width: 760px) {
    .grid {
      grid-template-columns: 1fr;
    }

    .art {
      height: 280px;
      order: -1;
    }

    .art :global(.sn-character) {
      height: 260px;
    }
  }
</style>
