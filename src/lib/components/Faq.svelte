<script lang="ts">
  import Icon from './Icon.svelte';
  import { FAQ } from '../data';
</script>

<div class="faq">
  {#each FAQ as item, i (item.q)}
    <details class="item">
      <summary>
        <span class="num">0{i + 1}</span>
        <span class="q">{item.q}</span>
        <span class="plus"><Icon name="plus" size={17} /></span>
      </summary>
      <p class="a">{item.a}</p>
    </details>
  {/each}
</div>

<style>
  .faq {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--line);
  }

  .item {
    border-bottom: 1px solid var(--line);
  }

  summary {
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 22px 4px;
    cursor: pointer;
    list-style: none;
    transition: color 0.2s;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover {
    color: var(--lime);
  }

  .num {
    width: 28px;
    flex: none;
    font-family: var(--display);
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--dim);
  }

  .q {
    flex: 1;
    font-family: var(--display);
    font-size: clamp(15px, 1.5vw, 18px);
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1.35;
  }

  .plus {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 50%;
    border: 1px solid var(--line);
    color: var(--muted);
    transition: all 0.3s var(--ease-spring);
  }

  details[open] .plus {
    background: var(--lime);
    border-color: var(--lime);
    color: var(--lime-ink);
    transform: rotate(45deg);
  }

  .a {
    padding: 0 54px 24px 46px;
    max-width: 820px;
    color: var(--muted);
    font-size: 14.5px;
    line-height: 1.65;
    animation: fade 0.35s var(--ease-out);
  }

  @keyframes fade {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }

  @media (max-width: 640px) {
    .a {
      padding: 0 8px 22px 46px;
    }
  }
</style>
