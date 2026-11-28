<script lang="ts">
  import Stick from './Stick.svelte';

  /**
   * Иллюстрации предметов: один и тот же пустой стикмен в маленькой сценке.
   * Математика — запускает бумажный самолётик по параболе, физика — качается
   * на маятнике, информатика — жонглирует нулём и единицей, химия — держит
   * колбу, биология — лезет по спирали ДНК. Рисуется в координатах 360×220.
   */
  type Id = 'math' | 'physics' | 'cs' | 'chemistry' | 'biology';

  let {
    id,
    active = false,
    label = '',
  }: {
    id: Id;
    active?: boolean;
    label?: string;
  } = $props();

  /** Спираль ДНК: две синусоиды и перекладины между ними. */
  const helixX = (y: number, dir: number): number =>
    258 + dir * 23 * Math.cos(((y - 30) / 150) * Math.PI * 2);
  const helix = (dir: number): string =>
    Array.from({ length: 101 }, (_, i) => {
      const y = -140 + i * 5;
      return `${i === 0 ? 'M' : 'L'}${helixX(y, dir).toFixed(1)} ${y}`;
    }).join(' ');
  const rungs = Array.from({ length: 33 }, (_, i) => {
    const y = -130 + i * 15;
    const a = helixX(y, 1);
    const b = helixX(y, -1);
    return { y, x1: Math.min(a, b).toFixed(1), x2: Math.max(a, b).toFixed(1) };
  });
  const dnaA = helix(1);
  const dnaB = helix(-1);
</script>

<svg
  class="scene {id}"
  class:active
  viewBox="0 0 360 220"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
>
  {#if label}<title>{label}</title>{/if}

  <g class="grid" aria-hidden="true">
    {#each [36, 76, 116, 156, 196] as y (y)}
      <line x1="28" y1={y} x2="336" y2={y} />
    {/each}
    {#each [36, 76, 116, 156, 196, 236, 276, 316] as x (x)}
      <line x1={x} y1="24" x2={x} y2="200" />
    {/each}
  </g>

  {#if id === 'math'}
    <g class="axis">
      <line x1="28" y1="190" x2="338" y2="190" />
      <line x1="28" y1="190" x2="28" y2="32" />
      <path class="solid" d="M338 190l-9-4v8l9-4Z" />
      <path class="solid" d="M28 32l-4 9h8l-4-9Z" />
    </g>

    <path class="curve" d="M 44 184 Q 180 -4 318 184" />
    <line class="drop-line" x1="181" y1="94" x2="181" y2="188" />
    <circle class="point" cx="181" cy="91" r="3.6" />

    <g class="plane">
      <path class="paper" d="M176 74 L206 88 L176 100 L183 88 Z" />
      <path class="fold" d="M183 88 H206" />
      <text class="mono" x="212" y="82">x₀</text>
    </g>

    <g class="speed">
      <path d="M 154 96 L 166 101" />
      <path d="M 146 106 L 158 111" />
      <path d="M 158 118 L 170 123" />
    </g>

    <Stick pose="reach" x={80} y={146} />
    <text class="mono" x="40" y="26">y = x²</text>
    <text class="mono" x="40" y="212">функция · график · парабола</text>
  {:else if id === 'physics'}
    <g class="hill">
      <path class="hill-fill" d="M 26 100 C 130 104 200 140 334 180 L334 198 L26 198 Z" />
      <path class="hill-line" d="M 26 100 C 130 104 200 140 334 180" />
    </g>
    <path class="snow" d="M 54 110l-5 5M 80 114l-5 5M 110 118l-5 5M 140 124l-5 5M 170 132l-5 5M 200 142l-5 5M 230 151l-5 5M 260 160l-5 5M 290 168l-5 5" />

    <g class="flag start">
      <line x1="34" y1="100" x2="34" y2="66" />
      <path class="cloth" d="M34 68l22 6-22 6Z" />
    </g>
    <g class="flag finish">
      <line x1="322" y1="178" x2="322" y2="146" />
      <path class="finish-cloth" d="M322 146h20v12h-20Z" />
      <path class="checker" d="M322 146h10v6h-10ZM332 152h10v6h-10Z" />
    </g>

    <g class="snow-dots">
      <circle cx="72" cy="42" r="2" />
      <circle cx="120" cy="28" r="1.6" />
      <circle cx="196" cy="52" r="2" />
      <circle cx="284" cy="36" r="1.6" />
      <circle cx="314" cy="72" r="2" />
    </g>

    <g transform="translate(88 76)">
      <g class="sled-run">
        <path class="sled-board" d="M-34 26H30q10 0 13-8" />
        <path class="sled-runner" d="M-30 32H28q9 0 12-6" />
        <path class="sled-post" d="M-20 26v6M18 26v6" />
        <Stick pose="sled" x={0} y={0} />
      </g>
    </g>

    <g class="speed snow-speed">
      <path d="M 120 92 L 138 98" />
      <path d="M 132 104 L 150 110" />
      <path d="M 112 112 L 130 118" />
    </g>

    <text class="mono" x="248" y="30">mgh = mv²/2</text>
    <text class="mono" x="40" y="212">горка · энергия · трение</text>
  {:else if id === 'cs'}
    <path class="brace" d="M64 34q-18 0-18 30v20q0 18-16 22 16 4 16 22v20q0 30 18 30" />
    <path class="brace" d="M296 34q18 0 18 30v20q0 18 16 22-16 4-16 22v20q0 30-18 30" />

    <g class="arcs">
      <path d="M150 116q-22-20-12-36" />
      <path d="M210 116q22-20 12-36" />
    </g>

    <g class="ball b0">
      <circle cx="138" cy="76" r="11" />
      <text class="ball-text" x="138" y="80">0</text>
    </g>
    <g class="ball b1">
      <circle class="orange-ball" cx="222" cy="70" r="11" />
      <text class="ball-text light" x="222" y="74">1</text>
    </g>

    <Stick pose="juggle" x={180} y={152} />

    <line class="ground" x1="34" y1="196" x2="330" y2="196" />
    <text class="mono" x="38" y="28">while (true) {'{'}</text>
    <text class="mono" x="38" y="212">цикл · рекурсия · биты</text>
  {:else if id === 'chemistry'}
    <line class="ground" x1="34" y1="198" x2="330" y2="198" />

    <g class="ladder">
      <line x1="142" y1="62" x2="128" y2="196" />
      <line x1="164" y1="62" x2="178" y2="196" />
      {#each [78, 102, 126, 150, 174, 192] as y (y)}
        <line
          x1={142 - (14 * (y - 62)) / 134}
          y1={y}
          x2={164 + (14 * (y - 62)) / 134}
          y2={y}
        />
      {/each}
    </g>

    <g class="flask">
      <path class="flask-body" d="M272 96v28l-26 56q-4 12 10 12h48q14 0 10-12l-26-56V96" />
      <ellipse class="flask-rim" cx="280" cy="96" rx="8" ry="2.6" />
      <path class="liquid" d="M256 162h48l8 22q2 8-6 8h-52q-8 0-6-8Z" />
      <path class="shine" d="M262 136l-12 40" />
    </g>

    <g class="bubbles">
      <circle class="bubble" style="animation-delay: -0.4s" cx="272" cy="158" r="3" />
      <circle class="bubble" style="animation-delay: -1.4s" cx="288" cy="146" r="4" />
      <circle class="bubble" style="animation-delay: -2.4s" cx="278" cy="132" r="2.6" />
    </g>

    <Stick pose="reach" x={150} y={130} />

    <g transform="translate(196 72)">
      <g class="toss">
        <rect class="element" x="-8" y="-8" width="16" height="16" rx="2" />
        <text class="element-text" x="0" y="3">Na</text>
      </g>
    </g>

    <g class="boom">
      <path d="M280 58v-14M280 132v-14M246 88h-14M328 88h-14M256 64l-10-10M304 112l10 10M304 64l10-10M256 112l-10 10" />
      <circle class="flash" cx="280" cy="88" r="12" />
      <circle class="puff" cx="266" cy="64" r="9" />
      <circle class="puff" cx="288" cy="56" r="11" />
      <circle class="puff" cx="304" cy="72" r="7" />
      <text class="boom-text" x="296" y="44">бум!</text>
    </g>

    <text class="mono" x="38" y="28">Na + H₂O →</text>
    <text class="mono" x="38" y="214">щелочной металл · реакция</text>
  {:else}
    <g class="dna">
      <path class="helix back" d={dnaB} />
      {#each rungs as rung (rung.y)}
        <line class="rung" x1={rung.x1} y1={rung.y} x2={rung.x2} y2={rung.y} />
      {/each}
      <path class="helix front" d={dnaA} />
    </g>

    <g class="climber">
      <Stick pose="climb" x={228} y={150} scale={0.86} flip rotate={8} />
    </g>

    <path class="up" d="M322 146v-42m0 0l-6 9m6-9l6 9" />

    <line class="ground" x1="34" y1="198" x2="330" y2="198" />
    <path class="tuft" d="M58 198v-12m0 12-6-9m6 9 7-8" />
    <path class="tuft" d="M78 198v-9m0 9-5-7m5 7 5-6" />
    <path class="leaf" d="M96 190c-12-2-19-12-17-24 12 1 20 10 17 24Z" />
    <path class="leaf" d="M96 190c1-11 8-17 18-19 1 10-7 18-18 19Z" />

    <g class="cell">
      <circle class="membrane" cx="84" cy="112" r="22" />
      <circle class="nucleus" cx="84" cy="112" r="7" />
      <circle class="organelle" cx="96" cy="102" r="2.4" />
      <circle class="organelle" cx="74" cy="122" r="1.8" />
    </g>

    <text class="mono" x="38" y="28">ДНК · двойная спираль</text>
    <text class="mono" x="38" y="214">клетка · наследственность</text>
  {/if}
</svg>

<style>
  .scene {
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .grid line {
    stroke: var(--sn-grid);
    stroke-width: 1;
    opacity: 0.55;
  }

  .axis line,
  .axis .solid {
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .axis .solid {
    fill: var(--sn-ink);
    stroke: none;
  }

  .curve {
    stroke: var(--sn-ink);
    stroke-width: 2.6;
    stroke-linecap: round;
  }

  .drop-line {
    stroke: var(--sn-orange);
    stroke-width: 1.3;
    stroke-dasharray: 3 5;
  }

  .point {
    fill: var(--sn-orange);
  }

  .plane {
    transform-box: fill-box;
    transform-origin: center;
    animation: glide 4.4s ease-in-out infinite;
  }

  .paper {
    fill: var(--sn-orange);
    stroke: var(--sn-ink);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }

  .fold {
    stroke: var(--sn-ink);
    stroke-width: 1.2;
    stroke-linecap: round;
  }

  .speed path {
    stroke: var(--sn-ink);
    stroke-width: 1.6;
    stroke-linecap: round;
    opacity: 0.35;
    animation: dashes 1.6s ease-in-out infinite;
  }

  .speed path:nth-child(2) {
    animation-delay: 0.18s;
  }

  .speed path:nth-child(3) {
    animation-delay: 0.36s;
  }

  .mono {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.06em;
    fill: var(--sn-dim);
  }

  /* Физика */
  .hill-fill {
    fill: color-mix(in srgb, var(--sn-grid) 30%, transparent);
  }

  .hill-line {
    stroke: var(--sn-ink);
    stroke-width: 2.6;
    stroke-linecap: round;
  }

  .snow {
    stroke: var(--sn-muted);
    stroke-width: 1.2;
    stroke-linecap: round;
  }

  .flag line {
    stroke: var(--sn-ink);
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  .cloth {
    fill: var(--sn-orange);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
    stroke-linejoin: round;
  }

  .finish-cloth {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .checker {
    fill: var(--sn-ink);
  }

  .snow-dots circle {
    fill: var(--sn-muted);
  }

  .sled-board {
    stroke: var(--sn-ink);
    stroke-width: 4;
    stroke-linecap: round;
  }

  .sled-runner {
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linecap: round;
  }

  .sled-post {
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linecap: round;
  }

  .sled-run {
    animation: sled-run 5s cubic-bezier(0.4, 0.03, 0.7, 0.6) infinite;
  }

  .snow-speed path {
    stroke: var(--sn-muted);
  }

  .ground {
    stroke: var(--sn-ink);
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  /* Информатика */
  .brace {
    stroke: var(--sn-ink);
    stroke-width: 3;
    stroke-linecap: round;
    opacity: 0.14;
  }

  .arcs path {
    stroke: var(--sn-muted);
    stroke-width: 1.2;
    stroke-dasharray: 2 5;
  }

  .ball circle {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 1.8;
  }

  .ball .orange-ball {
    fill: var(--sn-orange);
    stroke: var(--sn-ink);
  }

  .ball {
    transform-box: fill-box;
    transform-origin: center;
  }

  .b0 {
    animation: juggle-a 2.4s ease-in-out infinite;
  }

  .b1 {
    animation: juggle-b 2.4s ease-in-out infinite;
  }

  .ball-text {
    font-family: var(--sn-mono);
    font-size: 11px;
    font-weight: 700;
    fill: var(--sn-ink);
    text-anchor: middle;
    dominant-baseline: middle;
  }

  .ball-text.light {
    fill: var(--sn-ink);
  }

  /* Химия */
  .flask-body {
    fill: var(--sn-white);
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linejoin: round;
  }

  .flask-rim {
    stroke: var(--sn-ink);
    stroke-width: 1.6;
    fill: none;
  }

  .liquid {
    fill: color-mix(in srgb, var(--sn-orange) 28%, transparent);
    stroke: var(--sn-orange);
    stroke-width: 1.6;
    stroke-linejoin: round;
  }

  .shine {
    stroke: var(--sn-grid);
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  .bubble {
    fill: color-mix(in srgb, var(--sn-orange) 26%, transparent);
    stroke: var(--sn-orange);
    stroke-width: 1.8;
    transform-box: fill-box;
    transform-origin: center;
    animation: rise 3.2s ease-in infinite;
  }

  .ladder line {
    stroke: var(--sn-ink);
    stroke-width: 1.8;
    stroke-linecap: round;
  }

  .element {
    fill: var(--sn-orange);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .element-text {
    font-family: var(--sn-mono);
    font-size: 7px;
    font-weight: 700;
    fill: var(--sn-ink);
    text-anchor: middle;
    dominant-baseline: middle;
  }

  .toss {
    transform-box: fill-box;
    transform-origin: center;
    animation: toss 4.2s cubic-bezier(0.3, 0.7, 0.5, 1) infinite;
  }

  .boom {
    transform-box: view-box;
    transform-origin: 280px 88px;
    animation: boom 4.2s ease-out infinite;
    opacity: 0;
  }

  .boom path {
    stroke: var(--sn-orange);
    stroke-width: 2.2;
    stroke-linecap: round;
  }

  .flash {
    fill: var(--sn-orange);
  }

  .puff {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
  }

  .boom-text {
    font-family: var(--sn-display);
    font-size: 12px;
    font-weight: 900;
    fill: var(--sn-orange-ink);
    letter-spacing: -0.04em;
  }

  /* Биология */
  .scene.biology {
    overflow: hidden;
  }

  .dna {
    animation: dna-scroll 7s linear infinite;
  }

  .climber {
    animation: climb-bob 1.15s ease-in-out infinite;
  }

  .up {
    stroke: var(--sn-orange);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .helix {
    stroke: var(--sn-ink);
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .helix.back {
    stroke: var(--sn-muted);
    opacity: 0.55;
  }

  .rung {
    stroke: var(--sn-grid);
    stroke-width: 1.6;
    stroke-dasharray: 2 4;
  }

  .tuft {
    stroke: var(--sn-muted);
    stroke-width: 1.4;
    stroke-linecap: round;
  }

  .leaf {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 1.4;
    stroke-linejoin: round;
  }

  .membrane {
    fill: none;
    stroke: var(--sn-muted);
    stroke-width: 1.4;
    stroke-dasharray: 3 4;
  }

  .nucleus {
    fill: var(--sn-orange);
    stroke: var(--sn-ink);
    stroke-width: 1.2;
  }

  .organelle {
    fill: var(--sn-ink);
    opacity: 0.55;
  }

  @keyframes glide {
    0%,
    100% {
      transform: translate(0, 0) rotate(0deg);
    }
    50% {
      transform: translate(3px, -3px) rotate(2deg);
    }
  }

  @keyframes dashes {
    0%,
    100% {
      opacity: 0.2;
    }
    50% {
      opacity: 0.55;
    }
  }

  @keyframes sled-run {
    0% {
      transform: translate(0, 0) rotate(-2deg);
      opacity: 0;
    }
    5% {
      opacity: 1;
    }
    25% {
      transform: translate(34px, 6px) rotate(0deg);
    }
    50% {
      transform: translate(82px, 17px) rotate(3deg);
    }
    75% {
      transform: translate(130px, 40px) rotate(8deg);
    }
    78% {
      transform: translate(178px, 62px) rotate(12deg);
      opacity: 1;
    }
    90% {
      transform: translate(178px, 62px) rotate(12deg);
      opacity: 1;
    }
    98%,
    100% {
      transform: translate(178px, 62px) rotate(12deg);
      opacity: 0;
    }
  }

  @keyframes juggle-a {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(14px);
    }
  }

  @keyframes juggle-b {
    0%,
    100% {
      transform: translateY(-12px);
    }
    50% {
      transform: translateY(2px);
    }
  }

  @keyframes rise {
    0% {
      transform: translateY(0) scale(0.6);
      opacity: 0;
    }
    20% {
      opacity: 0.9;
    }
    65% {
      opacity: 0.8;
    }
    100% {
      transform: translateY(-58px) scale(1.15);
      opacity: 0;
    }
  }

  @keyframes toss {
    0% {
      transform: translate(0, 0) rotate(0deg);
      opacity: 0;
    }
    4% {
      opacity: 1;
    }
    20% {
      transform: translate(18px, -10px) rotate(80deg);
    }
    38% {
      transform: translate(52px, 4px) rotate(180deg);
    }
    50% {
      transform: translate(84px, 26px) rotate(260deg);
      opacity: 1;
    }
    55%,
    100% {
      transform: translate(84px, 26px) rotate(280deg);
      opacity: 0;
    }
  }

  @keyframes boom {
    0%,
    46% {
      transform: scale(0.2);
      opacity: 0;
    }
    51% {
      transform: scale(1);
      opacity: 1;
    }
    60% {
      transform: scale(1.08);
      opacity: 0.95;
    }
    80% {
      transform: scale(1.18);
      opacity: 0;
    }
    100% {
      transform: scale(0.2);
      opacity: 0;
    }
  }

  @keyframes dna-scroll {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(150px);
    }
  }

  @keyframes climb-bob {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-3px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .plane,
    .speed path,
    .sled-run,
    .b0,
    .b1,
    .bubble,
    .toss,
    .boom,
    .dna,
    .climber {
      animation: none !important;
    }
  }
</style>
