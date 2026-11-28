<script lang="ts">
  import { subjectMotion, toggleSubjectMotion } from './subject-motion.svelte';
</script>

<button class="motion-toggle" type="button" onclick={toggleSubjectMotion}>
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    {#if subjectMotion.paused}
      <path d="m6 4 6 4-6 4V4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
    {:else}
      <path d="M6 4v8m4-8v8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
    {/if}
  </svg>
  {subjectMotion.paused ? 'Возобновить анимации' : 'Пауза анимаций'}
</button>

<style>
  .motion-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 7px;
    border: 0;
    border-radius: var(--sn-radius);
    background: none;
    color: var(--sn-muted);
    font-size: var(--sn-small);
    font-weight: 550;
    cursor: pointer;
  }

  .motion-toggle:hover {
    color: var(--sn-orange-ink);
    background: var(--sn-orange-soft);
  }

  @media (prefers-reduced-motion: reduce) {
    .motion-toggle {
      display: none;
    }
  }
</style>
