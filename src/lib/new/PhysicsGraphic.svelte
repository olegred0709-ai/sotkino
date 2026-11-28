<script lang="ts">
  let { active = false }: { active?: boolean } = $props();
</script>

<svg class="graphic" class:active viewBox="0 0 360 220" fill="none" aria-hidden="true">
  <g class="grid">
    {#each [40, 80, 120, 160] as y (y)}
      <line x1="16" y1={y} x2="344" y2={y} />
    {/each}
    {#each [60, 100, 140, 180, 220, 260, 300] as x (x)}
      <line x1={x} y1="18" x2={x} y2="202" />
    {/each}
  </g>

  <!-- Наклонная плоскость -->
  <path class="plane" d="M 28 188 L 244 188 L 244 76 Z" />
  <path class="angle" d="M 200 188 A 44 44 0 0 0 218 151" />
  <text class="small" x="202" y="176">α</text>

  <g class="block">
    <path d="M 150 126 L 188 126 L 174 102 L 136 102 Z" />
    <text x="146" y="118">m</text>
  </g>

  <!-- Векторы -->
  <g class="vectors">
    <path class="vector orange" d="M 162 128 L 162 182" />
    <path class="vector orange" d="M 162 128 L 122 156" />
    <path class="vector" d="M 162 128 L 196 93" />
    <path class="head orange" d="M 162 188l-4-9h8l-4 9Z" />
    <path class="head orange" d="M 116 160l10-2-3 8-7-6Z" />
    <path class="head" d="M 201 88l-10 3 4 7 6-10Z" />
  </g>

  <!-- Маятник -->
  <g class="pendulum">
    <line x1="300" y1="40" x2="300" y2="132" class="string" />
    <circle cx="300" cy="140" r="10" />
    <path class="arc" d="M 276 92 A 38 38 0 0 1 324 92" />
  </g>

  <text class="label" x="26" y="22">F = ma</text>
  <text class="small" x="250" y="210">T = 2π√(l/g)</text>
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

  .plane {
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linejoin: round;
    fill: none;
  }

  .angle {
    stroke: var(--sn-muted);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }

  .block path {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linejoin: round;
  }

  .block text {
    font-family: var(--sn-body);
    font-style: italic;
    font-size: 12px;
    fill: var(--sn-ink);
  }

  .vector {
    stroke: var(--sn-ink);
    stroke-width: 1.8;
    stroke-linecap: round;
  }

  .vector.orange {
    stroke: var(--sn-orange);
  }

  .head {
    fill: var(--sn-ink);
  }

  .head.orange {
    fill: var(--sn-orange);
  }

  .pendulum line,
  .pendulum circle,
  .pendulum .arc {
    stroke: var(--sn-ink);
    stroke-width: 1.8;
  }

  .pendulum line {
    stroke-width: 1.2;
  }

  .pendulum .arc {
    stroke: var(--sn-muted);
    stroke-dasharray: 2 3;
  }

  .pendulum circle {
    fill: var(--sn-paper);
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

  :global(.sn-subject:hover) .vectors,
  :global(.sn-subject:focus-visible) .vectors,
  .active .vectors {
    transform-box: fill-box;
    transform-origin: center;
    animation: vectors 1.3s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .pendulum,
  :global(.sn-subject:focus-visible) .pendulum,
  .active .pendulum {
    transform-box: fill-box;
    transform-origin: 300px 40px;
    animation: swing 1.8s var(--sn-ease) forwards;
  }

  :global(.sn-subject:hover) .block,
  :global(.sn-subject:focus-visible) .block,
  .active .block {
    animation: block 1.2s var(--sn-ease) forwards;
  }

  @keyframes vectors {
    50% { transform: translate(3px, -4px); }
    to { transform: none; }
  }

  @keyframes swing {
    30% { transform: rotate(7deg); }
    60% { transform: rotate(-5deg); }
    to { transform: rotate(0); }
  }

  @keyframes block {
    50% { transform: translate(4px, -2px); }
    to { transform: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .vectors,
    .pendulum,
    .block {
      animation: none !important;
    }
  }
</style>
