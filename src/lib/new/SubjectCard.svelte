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
    grid-column: span 2;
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
    height: clamp(118px, 13.8vw, 176px);
    padding: 8px 14px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    transition: background-color 0.2s;
  }

  .art :global(svg) {
    width: 100%;
    height: 100%;
  }

  .body {
    padding: clamp(14px, 2vw, 22px);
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
    font-size: clamp(19px, 2.2vw, 27px);
  }

  .body p {
    margin-top: 8px;
    color: var(--sn-muted);
    font-size: 15px;
  }

  .soon {
    grid-column: span 3;
    display: grid;
    grid-template-columns: minmax(0, 145px) minmax(0, 1fr);
    align-items: center;
    background: transparent;
  }

  .soon .art {
    height: 100%;
    min-height: 100px;
    border: 0;
    background: transparent;
  }

  .soon .art :global(svg) {
    width: 100%;
    height: auto;
  }

  .body .status {
    margin-top: 4px;
    color: var(--sn-orange-ink);
    font-size: 13px;
    font-weight: 600;
  }

  @media (max-width: 760px) {
    .subject {
      grid-column: auto;
      display: grid;
      grid-template-columns: minmax(85px, 32%) minmax(0, 1fr);
      align-items: center;
    }

    .art {
      height: 100%;
      min-height: 92px;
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
