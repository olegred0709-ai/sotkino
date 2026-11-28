<script lang="ts">
  let {
    value = 0,
    size = 64,
    stroke = 5,
    color = 'var(--sn-orange)',
    label = '',
  }: { value?: number; size?: number; stroke?: number; color?: string; label?: string } = $props();

  const r = $derived((size - stroke) / 2);
  const c = $derived(2 * Math.PI * r);
</script>

<div class="sn-ring" style:width="{size}px" style:height="{size}px">
  <svg width={size} height={size} viewBox="0 0 {size} {size}" aria-hidden="true">
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sn-grid)" stroke-width={stroke} />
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
    />
  </svg>
  <span class="val">{Math.round(value)}<small>%</small></span>
  {#if label}<span class="lbl">{label}</span>{/if}
</div>

<style>
  .sn-ring {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
  }

  svg {
    position: absolute;
    inset: 0;
  }

  .val {
    position: relative;
    font-family: var(--sn-body);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  .val small {
    font-size: 9px;
    font-weight: 500;
    color: var(--sn-muted);
  }

  .lbl {
    position: absolute;
    bottom: -13px;
    font-family: var(--sn-mono);
    font-size: 9px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }
</style>
