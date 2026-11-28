<script lang="ts">
  import { mascot, setMascot } from './mascot.svelte';
</script>

<button
  class="toggle"
  class:on={mascot.enabled}
  role="switch"
  aria-checked={mascot.enabled}
  onclick={() => setMascot(!mascot.enabled)}
>
  <span class="track"><span class="thumb"></span></span>
  <span class="text">Сообщения персонажа</span>
  <span class="state">{mascot.enabled ? 'вкл' : 'выкл'}</span>
</button>

<style>
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
  }

  .track {
    position: relative;
    width: 30px;
    height: 16px;
    flex: none;
    border: 1px solid currentColor;
    border-radius: 999px;
    opacity: 0.55;
    transition: opacity 0.2s;
  }

  .thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: currentColor;
    transition: transform 0.3s var(--sn-ease);
  }

  .on .track {
    opacity: 1;
    border-color: var(--sn-orange);
  }

  .on .thumb {
    transform: translateX(14px);
    background: var(--sn-orange);
  }

  .text {
    opacity: 0.86;
  }

  .state {
    font-family: var(--sn-mono);
    font-size: 9px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    opacity: 0.72;
  }
</style>
