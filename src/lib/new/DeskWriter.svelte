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
  class="sn-desk-writer {extra}"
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
      <path d="M82 140V202" />
      <path d="M78 196H172" />
      <path d="M92 206V276" />
      <path d="M164 206V276" />
      <path d="M92 238H164" />
    </g>

    <!-- дальняя рука -->
    <g class="figure far-arm">
      <path d="M132 148L184 174L236 170" />
      <circle cx="241" cy="169" r="7" fill="var(--sn-ink)" stroke="none" />
    </g>

    <!-- ноги -->
    <g class="figure legs">
      <path d="M146 196L216 196L216 264" />
      <path d="M216 264L246 264" />
    </g>

    <!-- туловище -->
    <g class="figure torso">
      <path d="M128 132C137 150, 142 172, 146 196" />
    </g>

    <!-- голова -->
    <g class="figure head-motion">
      <circle cx="112" cy="82" r="40" />
    </g>

    <!-- стол -->
    <g class="prop table">
      <path d="M176 164H400" />
      <path d="M192 174V286" />
      <path d="M374 174V286" />
      <path d="M192 230H374" />
    </g>

    <!-- тетрадь -->
    <g class="notebook">
      <rect x="238" y="104" width="122" height="60" fill="var(--sn-white)" stroke="var(--sn-ink)" stroke-width="3" />
      <path d="M248 120H350M248 131H340M248 142H344" class="muted" stroke="var(--sn-grid-strong)" stroke-width="2.5" />
      <path class="ink-line accent" d="M250 153H302" stroke="var(--sn-orange)" stroke-width="3" stroke-linecap="round" />
      <path d="M238 104V164" stroke="var(--sn-ink)" stroke-width="4" />
    </g>

    <!-- ближняя рука с ручкой -->
    <g class="figure upper-arm">
      <path d="M136 144L196 166" />
    </g>
    <g class="hand-write">
      <path class="figure" d="M196 166L252 150" />
      <circle cx="257" cy="148" r="8" fill="var(--sn-ink)" stroke="none" />
      <path d="M262 144L294 128" class="accent" stroke="var(--sn-orange)" stroke-width="5" stroke-linecap="round" />
      <path d="M294 128L299 125" stroke="var(--sn-ink)" stroke-width="4" stroke-linecap="round" />
    </g>

    <!-- движение письма -->
    <g class="write-marks accent" stroke="var(--sn-orange)" stroke-width="3" stroke-linecap="round">
      <path d="M308 114L316 108" />
      <path d="M310 126L319 124" />
    </g>
  </g>
</svg>

<style>
  .sn-desk-writer {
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

  .figure circle {
    stroke-width: 15;
  }

  .scene .accent,
  .scene .accent path {
    stroke: var(--sn-orange) !important;
  }

  .scene .muted {
    stroke: var(--sn-grid-strong) !important;
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 112px 122px;
    animation: writer-head 4.2s ease-in-out infinite;
  }

  .head-motion circle {
    stroke-width: 15;
  }

  .hand-write {
    transform-box: view-box;
    transform-origin: 196px 166px;
    animation: writer-hand 1.35s ease-in-out infinite;
  }

  .ink-line {
    stroke-dasharray: 56;
    stroke-dashoffset: 56;
    animation: writer-ink 1.35s ease-in-out infinite;
  }

  .write-marks {
    animation: writer-marks 1.35s ease-in-out infinite;
  }

  .scene {
    transform-box: view-box;
    transform-origin: 210px 300px;
    animation: writer-breathe 4.2s ease-in-out infinite;
  }

  @keyframes writer-head {
    0%, 100% { transform: rotate(7deg); }
    50% { transform: rotate(11deg); }
  }

  @keyframes writer-hand {
    0%, 100% { transform: rotate(-3deg); }
    28% { transform: rotate(5deg); }
    55% { transform: rotate(0deg); }
    78% { transform: rotate(4deg); }
  }

  @keyframes writer-ink {
    0% { stroke-dashoffset: 56; opacity: 0.2; }
    45% { stroke-dashoffset: 10; opacity: 1; }
    70%, 100% { stroke-dashoffset: 0; opacity: 0.85; }
  }

  @keyframes writer-marks {
    0%, 55%, 100% { opacity: 0; transform: translate(0, 0); }
    65% { opacity: 1; transform: translate(2px, -2px); }
    80% { opacity: 0; transform: translate(6px, -4px); }
  }

  @keyframes writer-breathe {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-2px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .scene,
    .head-motion,
    .hand-write,
    .ink-line,
    .write-marks {
      animation: none !important;
      transform: none !important;
    }

    .ink-line {
      stroke-dashoffset: 0;
    }
  }
</style>
