<script lang="ts">
  import type { HomeSubject } from './subjects';
  import SubjectScene from './SubjectScene.svelte';

  let { subject }: { subject: HomeSubject } = $props();

  const Tag = $derived(subject.href ? 'a' : 'article');
</script>

<svelte:element
  this={Tag}
  class="sn-subject"
  class:soon={subject.soon}
  href={subject.href}
  aria-label={subject.soon ? `${subject.title} — раздел готовится` : undefined}
>
  <div class="top">
    <span class="index">{subject.index}</span>
    {#if subject.soon}
      <span class="status">скоро</span>
    {:else}
      <span class="status open">доступно</span>
    {/if}
  </div>

  <div class="art" aria-hidden="true">
    <SubjectScene id={subject.id} />
  </div>

  <div class="body">
    <div class="head">
      <h3>{subject.title}</h3>
      <span class="arrow" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
    </div>
    <p>{subject.description}</p>
    <div class="foot">
      <span class="meta">{subject.meta}</span>
      {#if subject.soon}
        <span class="hint">следующий этап</span>
      {:else}
        <span class="hint">24 темы внутри</span>
      {/if}
    </div>
  </div>
</svelte:element>

<style>
  .sn-subject {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 500px;
    border: 1px solid var(--sn-grid);
    background: rgba(252, 251, 248, 0.5);
    color: var(--sn-ink);
    overflow: hidden;
    transition:
      background 0.45s var(--sn-ease),
      border-color 0.45s var(--sn-ease),
      transform 0.45s var(--sn-ease);
  }

  .sn-subject[href] {
    cursor: pointer;
  }

  .sn-subject:hover,
  .sn-subject:focus-visible {
    background: var(--sn-white);
    border-color: var(--sn-ink);
    transform: translateY(-3px);
  }

  .sn-subject::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: var(--sn-orange);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.55s var(--sn-ease);
  }

  .sn-subject:hover::after,
  .sn-subject:focus-visible::after {
    transform: scaleX(1);
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22px 26px 0;
  }

  .index {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.14em;
    color: var(--sn-dim);
  }

  .status {
    font-family: var(--sn-mono);
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .status.open {
    color: var(--sn-muted);
  }

  .status.open::before {
    content: '';
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-right: 7px;
    border-radius: 50%;
    background: var(--sn-orange);
    vertical-align: 1px;
  }

  .art {
    height: 230px;
    margin: 6px 10px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.6s var(--sn-ease);
  }

  .sn-subject:hover .art {
    transform: translateY(-3px);
  }

  .body {
    display: flex;
    flex-direction: column;
    flex: 1;
    padding: 16px 26px 24px;
    border-top: 1px solid var(--sn-grid);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  h3 {
    font-size: clamp(28px, 2.6vw, 38px);
    font-weight: 900;
    letter-spacing: -0.055em;
    line-height: 1;
  }

  .arrow {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    flex: none;
    border: 1px solid var(--sn-grid);
    color: var(--sn-ink);
    transition:
      background 0.3s var(--sn-ease),
      border-color 0.3s var(--sn-ease),
      color 0.3s var(--sn-ease),
      transform 0.4s var(--sn-ease);
  }

  .sn-subject:hover .arrow {
    background: var(--sn-ink);
    border-color: var(--sn-ink);
    color: var(--sn-paper);
    transform: translateX(3px);
  }

  .body p {
    max-width: 460px;
    font-size: 14.5px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
    padding-top: 20px;
  }

  .meta {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.1em;
    color: var(--sn-ink);
    text-transform: uppercase;
  }

  .hint {
    font-family: var(--sn-mono);
    font-size: 9px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .soon .body p {
    color: var(--sn-dim);
  }

  @media (max-width: 900px) {
    .sn-subject {
      min-height: 440px;
    }

    .art {
      height: 200px;
    }
  }

  @media (max-width: 560px) {
    .sn-subject {
      min-height: 410px;
    }

    .top {
      padding: 18px 20px 0;
    }

    .art {
      height: 185px;
      margin-inline: 0;
    }

    .body {
      padding: 14px 20px 20px;
    }

    h3 {
      font-size: 31px;
    }

    .body p {
      font-size: 13.5px;
    }

    .foot {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }
  }
</style>
