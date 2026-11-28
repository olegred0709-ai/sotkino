<script lang="ts">
  let { compact = false }: { compact?: boolean } = $props();
</script>

<a class="logo" href="#/" aria-label="100 соткино — на главную">
  <span class="badge" aria-hidden="true">
    <span class="num">100</span>
    <span class="shine"></span>
  </span>
  {#if !compact}
    <span class="word">
      соткино<span class="dot">.</span>
    </span>
  {/if}
</a>

<style>
  .logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex: none;
  }

  .badge {
    position: relative;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: var(--lime);
    color: var(--lime-ink);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.6),
      0 6px 18px -8px rgba(200, 245, 60, 0.8);
    transform: rotate(-4deg);
    overflow: hidden;
    transition: transform 0.4s var(--ease-spring);
  }

  .logo:hover .badge {
    transform: rotate(4deg) scale(1.06);
  }

  .num {
    font-family: var(--display);
    font-size: 15px;
    font-weight: 900;
    letter-spacing: -0.06em;
    line-height: 1;
    transform: translateY(-0.5px);
  }

  .shine {
    position: absolute;
    inset: 0;
    background: linear-gradient(120deg, transparent 30%, rgba(255, 255, 255, 0.5) 45%, transparent 60%);
    transform: translateX(-120%);
    transition: transform 0.7s var(--ease-out);
  }

  .logo:hover .shine {
    transform: translateX(120%);
  }

  .word {
    font-family: var(--display);
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.05em;
    line-height: 1;
    color: var(--text);
  }

  .dot {
    color: var(--lime);
  }
</style>
