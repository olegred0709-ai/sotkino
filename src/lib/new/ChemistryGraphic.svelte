<script lang="ts">
  let { active = false }: { active?: boolean } = $props();

  const cx = 236;
  const cy = 108;
  const r = 58;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  });
  const hex = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
  const inner = pts.map(([x, y], i) => {
    const ix = cx + (x - cx) * 0.8;
    const iy = cy + (y - cy) * 0.8;
    return [ix, iy] as const;
  });
</script>

<svg class="graphic" class:active viewBox="0 0 360 220" fill="none" aria-hidden="true">
  <g class="grid">
    {#each [40, 80, 120, 160, 200] as y (y)}
      <line x1="16" y1={y} x2="344" y2={y} />
    {/each}
    {#each [60, 100, 140, 180, 220, 260, 300] as x (x)}
      <line x1={x} y1="18" x2={x} y2="202" />
    {/each}
  </g>

  <text class="formula" x="26" y="44">C₆H₆</text>
  <text class="small" x="26" y="62">бензол</text>

  <g class="chain">
    <path d="M 34 156 L 74 156 L 102 136" />
    <circle cx="34" cy="156" r="3" />
    <circle cx="102" cy="136" r="3" />
    <text class="atom" x="24" y="178">H₃C</text>
    <text class="atom" x="108" y="140">OH</text>
  </g>

  <g class="molecule">
    <path class="hex" d={hex} />
    <path class="aromatic" d={pts.map(([x, y]) => {
      const ix = cx + (x - cx) * 0.7;
      const iy = cy + (y - cy) * 0.7;
      return `${ix.toFixed(1)} ${iy.toFixed(1)}`;
    }).join(' L ').replace(/^/, 'M ') + ' Z'} />
    {#each inner as [x, y], i (i)}
      <line class="double" x1={pts[i]![0]} y1={pts[i]![1]} x2={x} y2={y} />
    {/each}
    {#each pts as [x, y], i (i)}
      <circle class="atom-dot" cx={x} cy={y} r="4.4" />
    {/each}
    <text class="ring-label" x={cx - 8} y={cy + 4}>C</text>
  </g>

  <text class="small" x="26" y="204">структурная формула</text>
</svg>

<style>
  .graphic {
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .grid line {
    stroke: var(--sn-grid);
    stroke-width: 1;
  }

  text {
    font-family: var(--sn-mono);
    fill: var(--sn-muted);
    font-size: 10px;
    letter-spacing: 0.06em;
  }

  .formula {
    font-family: var(--sn-body);
    font-size: 22px;
    font-weight: 700;
    fill: var(--sn-ink);
    letter-spacing: -0.02em;
  }

  .small {
    fill: var(--sn-dim);
  }

  .chain path {
    stroke: var(--sn-ink);
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  .chain circle {
    fill: var(--sn-ink);
  }

  .atom {
    font-family: var(--sn-body);
    font-size: 11px;
    fill: var(--sn-ink);
  }

  .molecule .hex,
  .molecule .aromatic {
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linejoin: round;
  }

  .molecule .aromatic {
    stroke-width: 1.2;
  }

  .double {
    stroke: var(--sn-orange);
    stroke-width: 1.4;
    opacity: 0.7;
  }

  .atom-dot {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .ring-label {
    font-family: var(--sn-body);
    font-size: 10px;
    fill: var(--sn-dim);
  }

  :global(.sn-subject:hover) .molecule,
  :global(.sn-subject:focus-visible) .molecule {
    transform-box: fill-box;
    transform-origin: center;
    animation: rotate 2s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .double,
  :global(.sn-subject:focus-visible) .double {
    animation: bonds 1.4s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .chain,
  :global(.sn-subject:focus-visible) .chain {
    animation: chain 1.2s var(--sn-ease) forwards;
  }

  @keyframes rotate {
    50% { transform: rotate(5deg); }
    to { transform: rotate(0); }
  }

  @keyframes bonds {
    50% { opacity: 1; stroke: var(--sn-ink); }
    to { opacity: 0.7; }
  }

  @keyframes chain {
    50% { transform: translateX(-4px); }
    to { transform: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .molecule,
    .double,
    .chain {
      animation: none !important;
    }
  }
</style>
