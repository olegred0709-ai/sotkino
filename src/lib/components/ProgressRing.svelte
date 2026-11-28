<script lang="ts">
  let {
    value = 0,
    size = 72,
    stroke = 7,
    color = 'var(--lime)',
    label = '',
  }: { value?: number; size?: number; stroke?: number; color?: string; label?: string } = $props();

  const r = $derived((size - stroke) / 2);
  const c = $derived(2 * Math.PI * r);
</script>

<div class="ring" style:width="{size}px" style:height="{size}px">
  <svg width={size} height={size} viewBox="0 0 {size} {size}" aria-hidden="true">
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" stroke-width={stroke} />
    <circle
      cx={size / 2}
      cy={size / 2}
      r={r}
      fill="none"
      stroke={color}
      stroke-width={stroke}
      stroke-linecap="round"
      stroke-dasharray={c}
      stroke-dashoffset={c - (c * Math.min(100, Math.max(0, value))) / 100}
      transform="rotate(-90 {size / 2} {size / 2})"
      style:filter="drop-shadow(0 0 6px {color})"
    />
  </svg>
  <div class="center">
    <strong>{Math.round(value)}%</strong>
    {#if label}<span>{label}</span>{/if}
  </div>
</div>

<style>
  .ring {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
  }

  .ring svg {
    position: absolute;
    inset: 0;
  }

  .center {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1;
  }

  .center strong {
    font-family: var(--display);
    font-size: 15px;
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  .center span {
    margin-top: 3px;
    font-size: 8px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--dim);
  }
</style>
