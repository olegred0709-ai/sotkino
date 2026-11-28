<script lang="ts">
  let { active = false }: { active?: boolean } = $props();

  const helix = (phase: number): string => {
    const points: string[] = [];
    for (let y = 24; y <= 196; y += 4) {
      const x = 112 + Math.sin((y / 34) + phase) * 34;
      points.push(`${points.length ? 'L' : 'M'} ${x.toFixed(1)} ${y}`);
    }
    return points.join(' ');
  };

  const rungs = Array.from({ length: 10 }, (_, i) => {
    const y = 32 + i * 18;
    const x1 = 112 + Math.sin((y / 34) + Math.PI) * 34;
    const x2 = 112 + Math.sin(y / 34) * 34;
    return [x1, x2, y] as const;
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

  <g class="dna">
    <path class="strand a" d={helix(0)} />
    <path class="strand b" d={helix(Math.PI)} />
    {#each rungs as [x1, x2, y], i (i)}
      <line class="rung" x1={x1} y1={y} x2={x2} y2={y} />
    {/each}
  </g>

  <g class="cell">
    <circle class="membrane" cx="282" cy="112" r="52" />
    <circle class="inner" cx="282" cy="112" r="42" />
    <circle class="nucleus" cx="292" cy="102" r="15" />
    <circle class="nucleolus" cx="296" cy="98" r="5" />
    <path class="organelle" d="M 256 132 q 10 -12 20 0 q 10 12 20 0" />
  </g>

  <text class="label" x="26" y="22">ДНК</text>
  <text class="small" x="26" y="212">двойная спираль</text>
  <text class="small" x="248" y="198">клетка</text>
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

  .strand {
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linecap: round;
  }

  .strand.b {
    stroke: var(--sn-muted);
  }

  .rung {
    stroke: var(--sn-orange);
    stroke-width: 1.5;
    opacity: 0.7;
  }

  .cell .membrane {
    stroke: var(--sn-ink);
    stroke-width: 1.8;
    fill: none;
  }

  .cell .inner {
    stroke: var(--sn-grid-strong);
    stroke-width: 1;
    stroke-dasharray: 3 4;
    fill: none;
  }

  .cell .nucleus {
    stroke: var(--sn-ink);
    stroke-width: 1.4;
    fill: var(--sn-paper);
  }

  .cell .nucleolus {
    fill: var(--sn-orange);
  }

  .organelle {
    stroke: var(--sn-muted);
    stroke-width: 1.2;
    fill: none;
  }

  text {
    font-family: var(--sn-mono);
    fill: var(--sn-muted);
    font-size: 10px;
    letter-spacing: 0.06em;
  }

  .small {
    fill: var(--sn-dim);
  }

  :global(.sn-subject:hover) .dna,
  :global(.sn-subject:focus-visible) .dna {
    transform-box: fill-box;
    transform-origin: center;
    animation: shift 1.8s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .rung,
  :global(.sn-subject:focus-visible) .rung {
    animation: rung 1.2s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .nucleus,
  :global(.sn-subject:focus-visible) .nucleus {
    animation: pulse 1.6s var(--sn-ease) forwards;
  }

  @keyframes shift {
    50% { transform: translateY(-4px) scaleX(0.96); }
    to { transform: none; }
  }

  @keyframes rung {
    50% { opacity: 1; stroke-width: 2.4; }
    to { opacity: 0.7; }
  }

  @keyframes pulse {
    50% { transform: scale(1.08); transform-origin: 292px 102px; }
    to { transform: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .dna,
    .rung,
    .nucleus {
      animation: none !important;
    }
  }
</style>
