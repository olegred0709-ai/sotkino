<script lang="ts">
  let { active = false }: { active?: boolean } = $props();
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

  <g class="code">
    <text x="26" y="38" class="accent">&lt;/&gt;</text>
    <text x="26" y="58">while</text>
    <text x="26" y="74" class="indent">n &gt; 0:</text>
    <text x="26" y="90" class="indent orange">n = n // 2</text>
    <text x="26" y="106">print(n)</text>
  </g>

  <g class="tree">
    <path class="link" d="M 240 56 L 210 104 M 240 56 L 270 104 M 210 104 L 190 152 M 210 104 L 230 152 M 270 104 L 290 152" />
    <circle cx="240" cy="56" r="9" class="node root" />
    <circle cx="210" cy="104" r="8" class="node" />
    <circle cx="270" cy="104" r="8" class="node" />
    <circle cx="190" cy="152" r="7" class="node" />
    <circle cx="230" cy="152" r="7" class="node" />
    <circle cx="290" cy="152" r="7" class="node" />
  </g>

  <g class="array">
    {#each [0, 1, 2, 3, 4] as i (i)}
      <rect x={168 + i * 28} y="182" width="28" height="24" />
      <text x={182 + i * 28} y="198" class="cell">{i * 2}</text>
    {/each}
    <path class="arrow" d="M 300 194 L 316 194" />
  </g>

  <text class="label" x="26" y="126">O(log n)</text>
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
    letter-spacing: 0.04em;
  }

  .accent {
    fill: var(--sn-orange);
    font-size: 13px;
  }

  .indent {
    transform: translateX(10px);
  }

  .orange {
    fill: var(--sn-orange);
  }

  .label {
    fill: var(--sn-dim);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .link {
    stroke: var(--sn-ink);
    stroke-width: 1.2;
  }

  .node {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .node.root {
    fill: var(--sn-orange);
    stroke: var(--sn-orange);
  }

  .array rect {
    stroke: var(--sn-ink);
    stroke-width: 1.1;
    fill: none;
  }

  .cell {
    font-family: var(--sn-body);
    font-size: 10px;
    fill: var(--sn-ink);
    text-anchor: middle;
  }

  .arrow {
    stroke: var(--sn-orange);
    stroke-width: 1.4;
    stroke-linecap: round;
  }

  .active .node {
    animation: node 1.8s var(--sn-ease) both;
  }

  .active .link {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: link 1.4s var(--sn-ease) 0.2s forwards;
  }

  .active .array {
    animation: array 1.4s var(--sn-ease) both;
  }

  @keyframes node {
    0%, 60% { transform: scale(0.6); transform-origin: center; opacity: 0.3; }
    to { transform: scale(1); opacity: 1; }
  }

  @keyframes link {
    to { stroke-dashoffset: 0; }
  }

  @keyframes array {
    from { opacity: 0; transform: translateY(6px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .active .node,
    .active .link,
    .active .array {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
