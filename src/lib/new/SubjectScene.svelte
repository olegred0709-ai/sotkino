<script lang="ts">
  import { onMount } from 'svelte';
  import { subjectMotion } from './subject-motion.svelte';
  import Stick from './Stick.svelte';

  type Id = 'math' | 'physics' | 'cs' | 'chemistry' | 'biology';

  let { id, label = '' }: { id: Id; label?: string } = $props();
  let scene: SVGSVGElement;
  let playing = $state(false);

  onMount(() => {
    const observer = new IntersectionObserver(([entry]) => {
      playing = entry?.isIntersecting === true;
    });

    observer.observe(scene);
    return () => observer.disconnect();
  });

  /** Спираль ДНК: две синусоиды и перекладины между ними. */
  const helixX = (y: number, dir: number): number =>
    258 + dir * 23 * Math.cos(((y - 30) / 150) * Math.PI * 2);
  const helix = (dir: number): string =>
    Array.from({ length: 101 }, (_, i) => {
      const y = -170 + i * 5;
      return `${i === 0 ? 'M' : 'L'}${helixX(y, dir).toFixed(1)} ${y}`;
    }).join(' ');
  const rungs = Array.from({ length: 36 }, (_, i) => {
    const y = -175 + i * 15;
    const a = helixX(y, 1);
    const b = helixX(y, -1);
    return { y, x1: Math.min(a, b).toFixed(1), x2: Math.max(a, b).toFixed(1) };
  });
  const dnaA = helix(1);
  const dnaB = helix(-1);
</script>

<svg
  class="scene {id}"
  bind:this={scene}
  class:playing
  class:still={subjectMotion.paused}
  viewBox="0 0 360 220"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
>
  {#if label}
    <title>{label}</title>
    {#if id === 'math'}<desc>Прямоугольный треугольник со сторонами 3, 4 и 5. 3² + 4² = 5².</desc>{/if}
  {/if}

  <g class="grid" aria-hidden="true">
    {#each [36, 76, 116, 156, 196] as y (y)}
      <line x1="28" y1={y} x2="336" y2={y} />
    {/each}
    {#each [36, 76, 116, 156, 196, 236, 276, 316] as x (x)}
      <line x1={x} y1="24" x2={x} y2="200" />
    {/each}
  </g>

  {#if id === 'math'}
    <Stick pose="reach" x={92} y={147} />
    <line class="ground" x1="42" y1="193" x2="127" y2="193" />
    <path class="triangle" pathLength="1" d="M164 154V82l96 72Z" />
    <g class="proof">
      <path class="right-angle" d="M164 142h12v12" />
      <text class="measure" x="149" y="121">3</text>
      <text class="measure" x="213" y="173">4</text>
      <text class="measure hypotenuse" x="223" y="115">5</text>
    </g>
    <text class="equation" x="211" y="204">3² + 4² = 5²</text>
    <g class="pencil">
      <path d="M0 0l5-13 22-22 8 8-22 22Z" />
      <path class="pencil-detail" d="m5-13 8 8m10-26 8 8M0 0l7-3-4-4Z" />
    </g>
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

    <g transform="translate(88 96)">
      <g class="sled-run">
        <path class="sled-board" d="M-24 4H34q10 0 13-8" />
        <path class="sled-runner" d="M-27 13H33q12 0 16-10" />
        <path class="sled-post" d="M-16 4v9M23 4v9" />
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
    <text class="logic-title" x="30" y="32">Исключающее ИЛИ</text>
    <Stick pose="reach" x={53} y={145} scale={0.82} />
    <path class="wire" d="M116 79h31v18h22m-53 35h31v-18h22m57-9h43" />
    <path class="gate" d="M165 78q23 27 0 54 42 0 63-27-21-27-63-27Z" />
    <path class="wire" d="M156 78q23 27 0 54" />
    {#each [[0,0],[1,0],[1,1],[0,1]] as bits, i}
      <g class="logic-frame" class:poster={i === 1} style:animation-delay={-((4-i)%4)*1.6 + 's'}>
        {#each bits as bit, row}
          <g class="switch" class:on={bit === 1} transform="translate(86 {65 + row * 53})">
            <rect width="31" height="28" rx="5" />
            <text x="15.5" y="20">{bit}</text>
          </g>
        {/each}
        <g class="bulb" class:lit={bits[0] !== bits[1]}>
          <circle cx="283" cy="99" r="16" />
          <path class="wire" d="M276 116v6h14v-6m-12 10h10" />
          {#if bits[0] !== bits[1]}<path class="rays" d="M283 71v-8m-22 17-6-6m50 6 6-6m-1 25h8" />{/if}
        </g>
        <text class="logic-result" x="207" y="180">{bits[0]} ⊕ {bits[1]} = {bits[0] ^ bits[1]}</text>
      </g>
    {/each}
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
      <circle class="bubble" style="animation-delay: 2.65s" cx="272" cy="158" r="3" />
      <circle class="bubble" style="animation-delay: 2.83s" cx="288" cy="146" r="4" />
      <circle class="bubble" style="animation-delay: 3.01s" cx="278" cy="132" r="2.6" />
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
    overflow: hidden;
  }

  .grid line {
    stroke: var(--sn-grid);
    stroke-width: 1;
    opacity: 0.55;
  }

  .math {
    --proof-cycle: 6.2s;
  }

  .triangle {
    stroke: var(--sn-ink);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    animation: draw-triangle var(--proof-cycle) linear infinite;
  }

  .right-angle {
    stroke: var(--sn-orange-ink);
    stroke-width: 1.8;
  }

  .proof {
    animation: show-measures var(--proof-cycle) ease-out infinite;
  }

  .measure,
  .equation {
    font-family: var(--sn-mono);
    font-weight: 700;
    text-anchor: middle;
    fill: var(--sn-ink);
  }

  .measure {
    font-size: 17px;
  }

  .hypotenuse,
  .equation {
    fill: var(--sn-orange-ink);
  }

  .equation {
    font-size: 19px;
    animation: show-equation var(--proof-cycle) ease-out infinite;
  }

  .pencil {
    fill: var(--sn-orange);
    stroke: var(--sn-ink);
    stroke-width: 1.7;
    stroke-linejoin: round;
    opacity: 0;
    animation: draw-with-pencil var(--proof-cycle) linear infinite;
  }

  .pencil-detail {
    fill: var(--sn-ink);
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
    animation: sled-run 5.6s linear infinite;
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
  .logic-title, .logic-result, .switch text { font: 16px var(--sn-mono); fill: var(--sn-ink); }
  .logic-result, .switch text { text-anchor: middle; }
  .wire, .rays, .gate, .switch rect, .bulb circle {
    stroke: var(--sn-ink); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
  }
  .gate, .switch rect, .bulb circle { fill: var(--sn-white); }
  .on rect, .lit circle { fill: var(--sn-orange); }
  .rays { stroke: var(--sn-orange-ink); }
  .logic-frame { opacity: 0; animation: logic 6.4s steps(1, end) infinite; }
  .logic-frame.poster { opacity: 1; }
  @keyframes logic { 0%, 100% { opacity: 1; } 25% { opacity: 0; } }

  /* Химия */
  .chemistry {
    --reaction-cycle: 5.2s;
  }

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
    animation: rise var(--reaction-cycle) linear infinite backwards;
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
    animation: toss var(--reaction-cycle) cubic-bezier(0.3, 0.7, 0.5, 1) infinite;
  }

  .boom {
    transform-box: view-box;
    transform-origin: 280px 88px;
    animation: boom var(--reaction-cycle) ease-out infinite;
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
  .dna {
    animation: dna-scroll 4.6s linear infinite;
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

  @keyframes draw-triangle {
    0%, 8% { stroke-dasharray: 1; stroke-dashoffset: 1; }
    56%, 100% { stroke-dasharray: 1; stroke-dashoffset: 0; }
    0%, 92% { opacity: 1; }
    100% { opacity: 0; }
  }

  @keyframes draw-with-pencil {
    0% { opacity: 0; transform: translate(164px, 154px); }
    8% { opacity: 1; transform: translate(164px, 154px); }
    20% { transform: translate(164px, 82px); }
    40% { transform: translate(260px, 154px); }
    56% { opacity: 1; transform: translate(164px, 154px); }
    64%, 100% { opacity: 0; transform: translate(164px, 154px); }
  }

  @keyframes show-measures {
    0%, 56%, 100% { opacity: 0; }
    64%, 92% { opacity: 1; }
  }

  @keyframes show-equation {
    0%, 64%, 100% { opacity: 0; }
    72%, 92% { opacity: 1; }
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
    0%, 12% { transform: translate(0, 0) rotate(-2deg); }
    25% { transform: translate(28px, 4px); }
    40% { transform: translate(70px, 14px) rotate(7deg); }
    55% { transform: translate(124px, 32px) rotate(14deg); }
    72%, 100% { transform: translate(182px, 56px) rotate(15deg); }
    0%, 100% { opacity: 0; }
    9%, 88% { opacity: 1; }
  }

  @keyframes rise {
    0% { transform: translateY(0) scale(0.65); opacity: 0; }
    8%, 18% { opacity: 0.9; }
    31%, 100% { transform: translateY(-58px) scale(1.15); opacity: 0; }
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

  .scene:not(.playing) * {
    animation-play-state: paused;
  }

  .scene.still * {
    animation: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .scene * {
      animation: none !important;
    }
  }
</style>
