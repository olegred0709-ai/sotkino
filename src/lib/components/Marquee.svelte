<script lang="ts">
  let { items, speed = 38 }: { items: string[]; speed?: number } = $props();
  const line = $derived([...items, ...items]);
</script>

<div class="marquee" style:--speed="{speed}s" aria-hidden="true">
  <div class="track">
    {#each line as item, i (i)}
      <span class="item">{item}</span>
      <span class="sep">✳</span>
    {/each}
  </div>
</div>

<style>
  .marquee {
    overflow: hidden;
    border-block: 1px solid var(--line);
    background: rgba(255, 255, 255, 0.015);
    mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  }

  .track {
    display: flex;
    align-items: center;
    width: max-content;
    animation: marquee var(--speed) linear infinite;
  }

  .item {
    padding: 18px 26px;
    font-family: var(--display);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
    white-space: nowrap;
  }

  .sep {
    color: var(--lime);
    font-size: 12px;
    opacity: 0.55;
  }

  .marquee:hover .track {
    animation-play-state: paused;
  }
</style>
