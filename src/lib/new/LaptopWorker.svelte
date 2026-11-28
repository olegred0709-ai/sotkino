<script lang="ts">
  let {
    height,
    width,
    label = '',
    class: extra = '',
  }: {
    height?: number | string;
    width?: number | string;
    label?: string;
    class?: string;
  } = $props();
</script>

<svg
  class="sn-laptop-worker {extra}"
  viewBox="0 0 420 300"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:height={height}
  style:width={width}
>
  {#if label}<title>{label}</title>{/if}

  <g class="scene">
    <!-- стул -->
    <g class="prop">
      <path d="M72 138V204" />
      <path d="M68 198H164" />
      <path d="M82 208V276" />
      <path d="M156 208V276" />
      <path d="M82 240H156" />
    </g>

    <!-- ноги -->
    <g class="figure legs">
      <path d="M144 196L214 196L214 264" />
      <path d="M214 264L244 264" />
    </g>

    <!-- туловище -->
    <g class="figure torso">
      <path d="M124 128C134 148, 140 172, 144 196" />
    </g>

    <!-- голова -->
    <g class="figure head-motion">
      <circle cx="108" cy="78" r="40" />
    </g>

    <!-- капля усердия -->
    <path class="sweat" d="M158 50C165 58, 168 64, 164 70C160 75, 152 73, 151 66C151 61, 154 55, 158 50Z" fill="var(--sn-orange)" stroke="none" />

    <!-- стол -->
    <g class="prop table">
      <path d="M160 198H404" />
      <path d="M178 208V286" />
      <path d="M382 208V286" />
      <path d="M178 244H382" />
    </g>

    <!-- ноутбук: основание -->
    <g class="laptop">
      <path d="M226 198L342 198L328 184L242 184Z" fill="var(--sn-white)" stroke="var(--sn-ink)" stroke-width="3" />
      <g class="muted" stroke="var(--sn-grid-strong)" stroke-width="2">
        <path d="M252 190H322M248 194H326" />
        <path d="M262 186V197M278 186V197M294 186V197M310 186V197" />
      </g>
      <path d="M246 198H334" class="accent" stroke="var(--sn-orange)" stroke-width="3" />
    </g>

    <!-- ноутбук: экран -->
    <g class="laptop screen">
      <path d="M320 184L344 110L402 118L378 192Z" fill="var(--sn-ink)" stroke="var(--sn-ink)" stroke-width="4" />
      <path d="M329 178L349 122L392 129L373 186Z" fill="#242421" stroke="none" />
      <g class="code-lines accent" stroke="var(--sn-orange)" stroke-width="4" stroke-linecap="round">
        <path d="M339 140L374 145" />
        <path d="M341 151L382 157" />
        <path d="M343 162L369 166" />
        <path d="M345 173L377 178" />
      </g>
      <path d="M329 178L349 122L392 129L373 186Z" stroke="var(--sn-grid-strong)" stroke-width="1.5" />
    </g>

    <!-- дальняя рука -->
    <g class="figure far-upper">
      <path d="M122 146L180 176" />
    </g>
    <g class="hand-type left">
      <path class="figure" d="M180 176L258 188" />
      <circle cx="263" cy="189" r="8" fill="var(--sn-ink)" stroke="none" />
    </g>

    <!-- ближняя рука -->
    <g class="figure near-upper">
      <path d="M130 140L188 170" />
    </g>
    <g class="hand-type right">
      <path class="figure" d="M188 170L288 184" />
      <circle cx="293" cy="185" r="8" fill="var(--sn-ink)" stroke="none" />
    </g>

    <!-- speed-линии -->
    <g class="tap-marks accent" stroke="var(--sn-orange)" stroke-width="3" stroke-linecap="round">
      <path d="M248 172H258" />
      <path d="M276 174H288" />
      <path d="M304 176H314" />
    </g>
  </g>
</svg>

<style>
  .sn-laptop-worker {
    display: block;
    width: 100%;
    height: auto;
    max-width: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .scene path,
  .scene circle {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .prop path {
    stroke-width: 8;
    opacity: 0.78;
  }

  .figure path {
    stroke-width: 15;
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 108px 118px;
    animation: worker-head 2.4s ease-in-out infinite;
  }

  .head-motion circle {
    stroke-width: 15;
  }

  .scene .accent,
  .scene .accent path {
    stroke: var(--sn-orange) !important;
  }

  .scene .muted,
  .scene .muted path {
    stroke: var(--sn-grid-strong) !important;
  }

  .scene .sweat {
    stroke: none !important;
    fill: var(--sn-orange);
  }

  .hand-type {
    transform-box: view-box;
  }

  .hand-type.left {
    transform-origin: 180px 176px;
    animation: type-left 0.52s ease-in-out infinite;
  }

  .hand-type.right {
    transform-origin: 188px 170px;
    animation: type-right 0.52s ease-in-out infinite;
    animation-delay: 0.26s;
  }

  .code-lines path {
    animation: code-pulse 1.8s ease-in-out infinite;
  }

  .code-lines path:nth-child(2) {
    animation-delay: 0.2s;
  }

  .code-lines path:nth-child(3) {
    animation-delay: 0.4s;
  }

  .code-lines path:nth-child(4) {
    animation-delay: 0.6s;
  }

  .sweat {
    animation: sweat-drop 2.8s ease-in-out infinite;
  }

  .tap-marks {
    animation: tap-marks 0.52s ease-in-out infinite;
  }

  .scene {
    transform-box: view-box;
    transform-origin: 210px 300px;
    animation: worker-breathe 2.8s ease-in-out infinite;
  }

  @keyframes worker-head {
    0%, 100% { transform: rotate(8deg); }
    50% { transform: rotate(12deg); }
  }

  @keyframes type-left {
    0%, 100% { transform: rotate(-2deg); }
    50% { transform: rotate(3.5deg); }
  }

  @keyframes type-right {
    0%, 100% { transform: rotate(2deg); }
    50% { transform: rotate(-3.5deg); }
  }

  @keyframes code-pulse {
    0%, 100% { opacity: 0.35; }
    45% { opacity: 1; }
    65% { opacity: 0.55; }
  }

  @keyframes sweat-drop {
    0%, 20% { opacity: 0; transform: translate(0, 0); }
    35% { opacity: 1; transform: translate(0, 2px); }
    70% { opacity: 0.8; transform: translate(3px, 12px); }
    85%, 100% { opacity: 0; transform: translate(4px, 16px); }
  }

  @keyframes tap-marks {
    0%, 100% { opacity: 0.2; transform: translateY(0); }
    50% { opacity: 1; transform: translateY(-2px); }
  }

  @keyframes worker-breathe {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-2px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .scene,
    .head-motion,
    .hand-type,
    .code-lines path,
    .sweat,
    .tap-marks {
      animation: none !important;
      transform: none !important;
      opacity: 1;
    }
  }
</style>
