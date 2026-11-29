<script lang="ts">
  import type { HomeSubject } from './subjects';
  import SubjectScene from './SubjectScene.svelte';

  let { subject }: { subject: HomeSubject } = $props();

  const tag = $derived(subject.href ? 'a' : 'article');
</script>

<svelte:element this={tag} class="subject" class:soon={subject.soon} href={subject.href}>
  <div class="art" aria-hidden="true">
    <SubjectScene id={subject.id} />
  </div>
  <div class="body">
    <div class="heading">
      <h3>{subject.title}</h3>
      {#if subject.href}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      {/if}
    </div>
    {#if subject.soon}<p class="status">Скоро</p>{/if}
    <p>{subject.description}</p>
  </div>
</svelte:element>

<style>
  .subject {
    display: flex;
    min-width: 0;
    flex-direction: column;
    border: 1px solid var(--sn-grid);
    border-radius: var(--sn-radius);
    background: var(--sn-white);
    overflow: clip;
  }

  .subject[href] {
    transition: border-color 0.2s, background-color 0.2s;
  }

  .subject[href]:hover {
    border-color: var(--sn-orange-ink);
  }

  .subject[href]:hover .art {
    background: color-mix(in srgb, var(--sn-paper-2) 70%, var(--sn-orange-soft));
  }

  .subject[href]:hover .heading svg {
    transform: translateX(3px);
  }

  .art {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 360 / 220;
    height: auto;
    padding: 0;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    transition: background-color 0.2s;
  }

  .art :global(svg) {
    width: 100%;
    height: 100%;
  }

  .body {
    padding: clamp(16px, 2.1vw, 26px);
  }

  .heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .heading svg {
    flex: none;
    color: var(--sn-orange-ink);
    transition: transform 0.2s var(--sn-ease);
  }

  h3 {
    font-size: clamp(22px, 2.5vw, 31px);
  }

  .body p {
    margin-top: 8px;
    color: var(--sn-muted);
    font-size: clamp(15px, 1.15vw, 17px);
  }

  .soon {
    background: transparent;
  }

  .body .status {
    margin-top: 4px;
    color: var(--sn-orange-ink);
    font-size: 13px;
    font-weight: 600;
  }

  /* последняя карточка занимает всю строку: иначе в сетке 2×2 остаётся дыра */
  @media (min-width: 761px) {
    .subject:last-child {
      display: grid;
      grid-column: 1 / -1;
      grid-template-columns: minmax(200px, 32%) minmax(0, 1fr);
      align-items: center;
    }

    .subject:last-child .art {
      height: 100%;
      min-height: 190px;
      aspect-ratio: auto;
      border-bottom: 0;
      border-inline-end: 1px solid var(--sn-grid);
    }
  }

  @media (max-width: 760px) {
    .subject {
      display: grid;
      grid-template-columns: minmax(96px, 38%) minmax(0, 1fr);
      align-items: center;
    }

    .art {
      height: 100%;
      min-height: 108px;
      aspect-ratio: auto;
      padding-inline: 4px;
      border-bottom: 0;
      border-inline-end: 1px solid var(--sn-grid);
    }

    .art :global(svg) {
      width: 100%;
      height: auto;
    }
  }
</style>
