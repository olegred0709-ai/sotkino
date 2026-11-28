<script lang="ts">
  import { onMount } from 'svelte';
  import Character from './Character.svelte';

  let host: HTMLDivElement;
  let mx = $state(0);
  let my = $state(0);
  let reduced = $state(false);

  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    reduced = media.matches;
    const onChange = () => (reduced = media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  });

  function track(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    const rect = host.getBoundingClientRect();
    mx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    my = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
  }

  function reset(): void {
    mx = 0;
    my = 0;
  }
</script>

<svelte:window onpointermove={track} onpointerleave={reset} />

<div class="scene" bind:this={host} style:--mx={mx} style:--my={my}>
  <svg class="canvas" viewBox="0 0 900 640" fill="none" aria-label="График функции и касательная, рядом фирменный персонаж" role="img">
    <g class="graph-layer">
      <!-- Сетка графика -->
      <g class="graph-grid">
        {#each [120, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520, 560, 600, 640] as x (x)}
          <line x1={x} y1="76" x2={x} y2="520" />
        {/each}
        {#each [120, 160, 200, 240, 280, 320, 360, 400, 440, 480] as y (y)}
          <line x1="80" y1={y} x2="720" y2={y} />
        {/each}
      </g>

      <!-- Оси -->
      <g class="axes">
        <line x1="80" y1="520" x2="724" y2="520" />
        <line x1="80" y1="520" x2="80" y2="68" />
        <path d="M724 520l-9-4.5v9l9-4.5Z" class="solid" />
        <path d="M80 68l-4.5 9h9L80 68Z" class="solid" />
      </g>

      <!-- Подпись осей -->
      <text class="axis-label" x="738" y="525">x</text>
      <text class="axis-label" x="70" y="58">y</text>
      <text class="axis-zero" x="66" y="536">0</text>

      <!-- Функция -->
      <path
        class="curve draw-curve"
        pathLength="1"
        d="M 112 468 C 214 468 250 372 342 346 C 424 322 470 296 520 242 C 570 188 618 200 700 138"
      />

      <!-- Касательная -->
      <line class="tangent draw-tangent" x1="372" y1="340" x2="618" y2="170" pathLength="1" />
      <circle class="point draw-point" cx="520" cy="242" r="7" />

      <!-- Угол наклона -->
      <path class="angle" d="M 520 242 L 520 286 M 520 286 L 570 286" />
      <path class="angle-arc" d="M 520 266 A 24 24 0 0 1 541 278" />
      <text class="alpha" x="550" y="274">α</text>

      <!-- Подписи -->
      <text class="fn-label" x="372" y="326">f(x)</text>
      <text class="point-label" x="536" y="228">x₀</text>
      <text class="tangent-label" x="570" y="142">f′(x₀)</text>

      <!-- Формула -->
      <g class="formula-note">
        <line x1="80" y1="572" x2="412" y2="572" />
        <text x="80" y="602">f′(x₀) = tg α</text>
      </g>

      {#if !reduced}
        <circle class="travel" r="3.4" fill="#FF6036">
          <animateMotion dur="5.2s" repeatCount="indefinite" path="M520 242 L618 170" />
        </circle>
      {/if}
    </g>

    <Character
      pose="point"
      mx={mx}
      my={my}
      animated={!reduced}
      x={600}
      y={30}
      width={280}
      height={580}
      label="Фирменный персонаж Соткино указывает на касательную"
    />
  </svg>

  <div class="scene-caption">
    <span>f(x)</span>
    <span class="sep">/</span>
    <span>касательная</span>
    <span class="sep">/</span>
    <span class="accent">x₀</span>
  </div>
</div>

<style>
  .scene {
    position: relative;
    width: 100%;
    user-select: none;
  }

  .canvas {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .graph-layer {
    transform: translate(calc(var(--mx, 0) * 5px), calc(var(--my, 0) * 3px));
    transition: transform 1s var(--sn-ease);
  }

  .graph-grid line {
    stroke: #e1e0da;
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
    stroke-width: 4;
    stroke-linecap: round;
  }

  .tangent {
    stroke: var(--sn-orange);
    stroke-width: 3.5;
    stroke-linecap: round;
  }

  .point {
    fill: var(--sn-orange);
  }

  .angle,
  .angle-arc {
    stroke: var(--sn-muted);
    stroke-width: 1.2;
    stroke-linecap: round;
  }

  .angle {
    stroke-dasharray: 3 5;
  }

  text {
    font-family: var(--sn-body);
    fill: var(--sn-ink);
  }

  .axis-label {
    font-size: 19px;
    font-style: italic;
    font-weight: 500;
  }

  .axis-zero,
  .point-label,
  .fn-label,
  .tangent-label {
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.04em;
  }

  .axis-zero {
    fill: var(--sn-dim);
  }

  .fn-label {
    fill: var(--sn-muted);
    font-style: italic;
  }

  .point-label {
    fill: var(--sn-orange);
    font-size: 13px;
  }

  .tangent-label {
    fill: var(--sn-orange);
    font-size: 11px;
  }

  .alpha {
    font-size: 13px;
    fill: var(--sn-muted);
    font-style: italic;
  }

  .formula-note line {
    stroke: var(--sn-grid);
    stroke-width: 1;
  }

  .formula-note text {
    font-family: var(--sn-mono);
    font-size: 14px;
    letter-spacing: 0.02em;
    fill: var(--sn-muted);
  }

  .travel {
    opacity: 0.8;
  }

  .draw-curve,
  .draw-tangent,
  .draw-point {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  .draw-curve {
    animation: draw-curve 2.1s var(--sn-ease) 0.25s forwards;
  }

  .draw-tangent {
    animation: draw-tangent 1.1s var(--sn-ease) 1.45s forwards;
  }

  .draw-point {
    opacity: 0;
    animation: point-in 0.5s var(--sn-ease) 2.15s forwards;
  }

  .fn-label,
  .point-label,
  .tangent-label,
  .alpha,
  .formula-note {
    opacity: 0;
    animation: label-in 0.7s var(--sn-ease) 2.25s forwards;
  }

  .point-label { animation-delay: 2.35s; }
  .tangent-label { animation-delay: 2.5s; }
  .alpha { animation-delay: 2.4s; }
  .formula-note { animation-delay: 2.6s; }

  .scene-caption {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 2px;
    padding-left: 6px;
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .scene-caption .accent {
    color: var(--sn-orange-ink);
  }

  .sep {
    color: var(--sn-grid-strong);
  }

  @keyframes draw-curve {
    to { stroke-dashoffset: 0; }
  }

  @keyframes draw-tangent {
    to { stroke-dashoffset: 0; }
  }

  @keyframes point-in {
    from { opacity: 0; transform: scale(0.4); transform-origin: 520px 242px; }
    to { opacity: 1; transform: scale(1); transform-origin: 520px 242px; }
  }

  @keyframes label-in {
    to { opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    .graph-layer {
      transform: none;
    }

    .draw-curve,
    .draw-tangent {
      stroke-dasharray: none;
      stroke-dashoffset: 0;
      animation: none;
    }

    .draw-point,
    .fn-label,
    .point-label,
    .tangent-label,
    .alpha,
    .formula-note {
      opacity: 1;
      animation: none;
    }
  }

  @media (max-width: 900px) {
    .canvas {
      margin-inline: -10px;
      width: calc(100% + 20px);
    }
  }

  @media (max-width: 560px) {
    .scene-caption {
      display: none;
    }
  }
</style>
