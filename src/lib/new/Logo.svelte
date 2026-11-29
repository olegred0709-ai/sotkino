<script lang="ts">
  let {
    size = 'md',
    href = '#/',
    onclick,
  }: { size?: 'md' | 'lg'; href?: string; onclick?: () => void } = $props();
  const letters = [...'соткино'];
</script>

<a class="sn-logo {size}" {href} {onclick} aria-label="Соткино — на главную">
  <span class="letters">
    {#each letters as letter, i (i)}
      <span class="letter" style:--i={i}>{letter}</span>
    {/each}
  </span>
  <span class="logo-mark" aria-hidden="true"></span>
</a>

<style>
  .sn-logo {
    display: inline-flex;
    align-items: flex-end;
    gap: 2px;
    color: inherit;
    text-decoration: none;
    line-height: 0.9;
    white-space: nowrap;
  }

  .letters {
    display: inline-flex;
    font-family: var(--sn-display);
    font-size: 32px;
    font-weight: 800;
    letter-spacing: -0.055em;
    line-height: 0.9;
  }

  .letter {
    display: inline-block;
    animation: sn-drop 0.65s var(--sn-ease) both;
    animation-delay: calc(var(--i) * 28ms);
  }

  .logo-mark {
    width: 6px;
    height: 6px;
    margin-bottom: 2px;
    flex: none;
    background: currentColor; border-radius:50%;
    transition: transform 0.35s var(--sn-ease);
  }

  .sn-logo:hover .logo-mark {
    transform: rotate(45deg);
  }

  .lg {
    gap: 12px;
  }

  .lg .letters {
    font-size: clamp(26px, 3vw, 40px);
    letter-spacing: 0.02em;
  }

  .lg .logo-mark {
    width: 10px;
    height: 10px;
    margin-bottom: 5px;
  }

  @keyframes sn-drop {
    from {
      opacity: 0;
      transform: translateY(0.6em);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .letter {
      animation: none;
    }
  }
</style>
