<script lang="ts">
  let { active = false }: { active?: boolean } = $props();
</script>

<svg class="graphic" class:active viewBox="0 0 360 220" fill="none" aria-hidden="true">
  <g class="grid">
    {#each [40, 80, 120, 160, 200] as y (y)}
      <line x1="24" y1={y} x2="330" y2={y} />
    {/each}
    {#each [80, 120, 160, 200, 240, 280] as x (x)}
      <line x1={x} y1="28" x2={x} y2="196" />
    {/each}
  </g>

  <g class="axes">
    <line x1="24" y1="196" x2="334" y2="196" />
    <line x1="24" y1="196" x2="24" y2="28" />
    <path d="M334 196l-8-4v8l8-4Z" class="solid" />
    <path d="M24 28l-4 8h8l-4-8Z" class="solid" />
  </g>

  <path class="curve draw" pathLength="1" d="M 38 184 C 92 184 112 112 166 100 C 220 88 248 54 300 44" />
  <line class="tangent draw-tangent" x1="128" y1="142" x2="224" y2="76" pathLength="1" />
  <circle class="point" cx="176" cy="96" r="4.5" />

  <g class="triangle">
    <path d="M 246 184 L 316 184 L 246 126 Z" />
    <path class="angle" d="M 246 160 A 24 24 0 0 0 270 184" />
    <text x="258" y="178">α</text>
  </g>

  <text class="label" x="32" y="22">y = f(x)</text>
  <text class="small" x="188" y="86">x₀</text>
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

  .axes line,
  .axes .solid {
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .axes .solid {
    fill: var(--sn-ink);
    stroke: none;
  }

  .curve {
    stroke: var(--sn-ink);
    stroke-width: 2.6;
    stroke-linecap: round;
  }

  .tangent {
    stroke: var(--sn-orange);
    stroke-width: 2.4;
    stroke-linecap: round;
  }

  .point {
    fill: var(--sn-orange);
  }

  .triangle path {
    stroke: var(--sn-ink);
    stroke-width: 1.4;
    stroke-linejoin: round;
  }

  .triangle .angle {
    stroke: var(--sn-muted);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }

  text {
    font-family: var(--sn-mono);
    fill: var(--sn-muted);
    font-size: 10px;
    letter-spacing: 0.06em;
  }

  .triangle text {
    font-family: var(--sn-body);
    font-style: italic;
    font-size: 11px;
    fill: var(--sn-ink);
  }

  .draw {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  .draw-tangent {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  :global(.sn-subject:hover) .draw,
  :global(.sn-subject:focus-visible) .draw,
  .active .draw {
    animation: draw 1.2s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .draw-tangent,
  :global(.sn-subject:focus-visible) .draw-tangent,
  .active .draw-tangent {
    animation: draw 0.8s var(--sn-ease) 0.65s forwards;
  }

  :global(.sn-subject:hover) .triangle,
  :global(.sn-subject:focus-visible) .triangle,
  .active .triangle {
    transform-box: fill-box;
    transform-origin: center;
    animation: tilt 1.4s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .point,
  :global(.sn-subject:focus-visible) .point,
  .active .point {
    animation: pulse 1.2s var(--sn-ease) infinite;
  }

  @keyframes draw {
    to { stroke-dashoffset: 0; }
  }

  @keyframes tilt {
    50% { transform: rotate(2deg); }
    to { transform: rotate(0); }
  }

  @keyframes pulse {
    50% { r: 6.5; }
  }

  @media (prefers-reduced-motion: reduce) {
    .draw,
    .draw-tangent {
      stroke-dasharray: none;
      stroke-dashoffset: 0;
    }
  }
</style>
