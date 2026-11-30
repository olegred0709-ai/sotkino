<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { subjectMotion } from './subject-motion.svelte';
  import { plural } from '../plural';

  let {
    streak = 0,
    label = '',
  }: {
    streak?: number;
    label?: string;
  } = $props();

  let host: HTMLButtonElement;
  let visible = $state(false);
  let reduced = $state(false);
  let clock = $state(0);
  let started = $state(false);
  let u = $state(0);
  let bubble = $state('');
  let hideTimer: number | undefined;
  let phraseIndex = Math.floor(Math.random() * 3);

  const W = 26;
  const H = 20;
  const HIP_UP = 36;
  const HIP_X = 90;
  const HIP_Y = 190;
  const TORSO = 56;

  /** каждый день серии — ступенька: идём всю лестницу, сколько бы дней ни было */
  const topStep = $derived(Math.max(10, Math.ceil((streak + 1) / 5) * 5));

  function phrasePools() {
    const day = plural(streak, ['день', 'дня', 'дней']);
    return {
      start: [
        'Начни с одной ступеньки. Завтра будет вторая.',
        'Пока ты внизу — это нормально. Лестница уже перед тобой.',
        'Первый день не обязан быть продуктивным. Достаточно начать.',
      ],
      low: [
        `${streak} ${day} подряд — это уже не ноль.`,
        'Не гонись за серией. Просто вернись завтра.',
        'Одна ступенька в день. Больше и не нужно.',
      ],
      mid: [
        'Первый флажок позади. Следующий — через несколько ступенек.',
        'Пять дней подряд — это уже ритм, а не случайность.',
        'Смотри на следующий флажок, а не на всю лестницу.',
      ],
      high: [
        `${streak} ${day} подряд. Это уже не случайность.`,
        'Ты не гонишься за рекордом. Ты просто не останавливаешься.',
        'Лестница длинная. Идти по ней спокойнее, чем кажется.',
      ],
    };
  }

  function speak() {
    const tier = streak >= 10 ? 'high' : streak >= 5 ? 'mid' : streak >= 1 ? 'low' : 'start';
    const pool = phrasePools()[tier];
    bubble = pool[phraseIndex % pool.length];
    phraseIndex += 1;
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      bubble = '';
    }, 6500);
  }

  type Pt = { x: number; y: number };

  const pos = $derived(reduced || (subjectMotion.paused && !started) ? streak : started ? u : 0);
  const step = $derived(Math.floor(pos));

  /** ноги: одна стоит на ступеньке, вторая переносится на следующую */
  const gait = $derived.by(() => {
    const k = Math.floor(pos);
    const f = pos - k;
    if (f < 0.5) {
      const t = f / 0.5;
      return { a: k + t, aLift: Math.sin(Math.PI * t) * 8, b: k + 1, bLift: 0 };
    }
    const t = (f - 0.5) / 0.5;
    return { a: k + 1, aLift: 0, b: k + 1 + t, bLift: Math.sin(Math.PI * t) * 8 };
  });

  const hipX = $derived(pos * W + W / 2);
  const hipY = $derived(-pos * H - HIP_UP + 1.1 * Math.cos(pos * Math.PI * 2) + 0.5 * Math.sin((clock / 4.6) * Math.PI * 2));
  const camX = $derived(HIP_X - hipX);
  const camY = $derived(HIP_Y - hipY);

  const foot = (s: number, lift: number): Pt => ({
    x: (s - pos) * W,
    y: (pos - s) * H + HIP_UP - lift,
  });
  const footA = $derived(foot(gait.a, gait.aLift));
  const footB = $derived(foot(gait.b, gait.bLift));

  const swing = $derived(Math.sin(pos * Math.PI * 2));

  /** колено выносится вперёд, локоть остаётся у корпуса */
  const knee = (foot: Pt, side: number): Pt => ({
    x: (side * 2 + foot.x) / 2 + 8,
    y: foot.y / 2,
  });
  const handA = $derived({ x: -2 - 7 * swing, y: -18 });
  const handB = $derived({ x: 10 + 7 * swing, y: -18 });
  const kneeA = $derived(knee(footA, -1));
  const kneeB = $derived(knee(footB, 1));

  const steps = $derived(Array.from({ length: topStep + 1 }, (_, i) => i));
  const flags = $derived(Array.from({ length: Math.floor(topStep / 5) }, (_, i) => (i + 1) * 5));

  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reduced = media.matches;
    };
    sync();
    media.addEventListener('change', sync);
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  });

  onDestroy(() => clearTimeout(hideTimer));

  $effect(() => {
    if (!visible || reduced || subjectMotion.paused) return;
    const total = Math.max(0, streak);
    const duration = Math.min(10, 0.8 + total * 0.22);
    let progress = total === 0 ? 1 : 0;
    let previous = 0;
    let frame = requestAnimationFrame(advance);
    started = true;
    u = 0;
    function advance(now: number) {
      if (previous) {
        const dt = Math.min(now - previous, 64) / 1000;
        clock += dt;
        if (progress < 1) {
          progress = Math.min(1, progress + dt / duration);
          const e = progress * progress * (3 - 2 * progress);
          u = total * e;
        }
      }
      previous = now;
      frame = requestAnimationFrame(advance);
    }
    return () => cancelAnimationFrame(frame);
  });
</script>

<button
  bind:this={host}
  class="sn-ladder-climber"
  type="button"
  onclick={speak}
  title="Нажми — скажу пару слов"
  aria-label={label || 'Стикмен поднимается по лестнице: каждая ступенька — день серии, флажок — каждые пять дней. Нажмите, чтобы он сказал пару слов.'}
>
  <svg viewBox="0 0 360 270" fill="none" aria-hidden="true">
    <g transform="translate({camX.toFixed(1)} {camY.toFixed(1)})">
      <!-- земля -->
      <path class="ground" d={`M${-34} 0H${W}`} />

      <!-- ступеньки -->
      {#each steps as s (s)}
        <g class="step" class:done={s < step} class:current={s === step}>
          <path class="tread" d={`M${s * W} ${-s * H}H${(s + 1) * W}`} />
          <path class="riser" d={`M${(s + 1) * W} ${-s * H}V${-(s + 1) * H}`} />
        </g>
      {/each}

      <!-- флажки каждые пять дней -->
      {#each flags as f (f)}
        <g class="flag" class:reached={f <= step}>
          <path class="pole" d={`M${(f + 1) * W} ${-f * H}V${-f * H - 22}`} />
          <path class="pennant" d={`M${(f + 1) * W} ${-f * H - 22}L${(f + 1) * W + 34} ${-f * H - 14}L${(f + 1) * W} ${-f * H - 6}Z`} />
          <text x={(f + 1) * W + 16} y={-f * H - 12}>{f}</text>
        </g>
      {/each}

      <!-- стикмен шагает по ступенькам, вид сбоку -->
      <g transform={`translate(${hipX.toFixed(1)} ${hipY.toFixed(1)})`}>
        <path class="limb" d={`M-2 0L${kneeA.x.toFixed(1)} ${kneeA.y.toFixed(1)}L${footA.x.toFixed(1)} ${footA.y.toFixed(1)}`} />
        <path class="limb" d={`M2 0L${kneeB.x.toFixed(1)} ${kneeB.y.toFixed(1)}L${footB.x.toFixed(1)} ${footB.y.toFixed(1)}`} />
        <path class="torso" d={`M0 0L3 ${-TORSO}`} />
        <path class="shoulders" d={`M0 ${-TORSO}H${6}`} />
        <path class="limb" d={`M0 ${-TORSO + 4}L-3 ${-36}L${handA.x.toFixed(1)} ${handA.y}`} />
        <path class="limb" d={`M4 ${-TORSO + 4}L2 ${-36}L${handB.x.toFixed(1)} ${handB.y}`} />
        <circle class="head" cx="5" cy={-TORSO - 26} r="20" />
      </g>
    </g>
  </svg>

  {#if bubble}
    <span class="bubble" role="status">{bubble}</span>
  {/if}
</button>

<style>
  .sn-ladder-climber {
    position: relative;
    display: block;
    width: 100%;
    max-width: 360px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .sn-ladder-climber svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: hidden;
  }

  .ground {
    stroke: var(--sn-ink);
    stroke-width: 2.4;
    stroke-linecap: round;
  }

  .tread,
  .riser {
    stroke: var(--sn-grid-strong);
    stroke-width: 2.4;
    stroke-linecap: round;
    transition: stroke 0.25s;
  }

  .step.done .tread,
  .step.done .riser {
    stroke: var(--sn-ink);
    stroke-width: 3;
  }

  .step.current .tread {
    stroke: var(--sn-lime);
    stroke-width: 4.5;
  }

  .step.current .riser {
    stroke: var(--sn-ink);
    stroke-width: 3;
  }

  .pole {
    stroke: var(--sn-grid-strong);
    stroke-width: 1.8;
    stroke-linecap: round;
  }

  .pennant {
    fill: none;
    stroke: var(--sn-grid-strong);
    stroke-width: 1.8;
    stroke-linejoin: round;
  }

  .flag text {
    fill: var(--sn-muted);
    font: 11px var(--sn-mono);
    text-anchor: middle;
  }

  .flag.reached .pole {
    stroke: var(--sn-ink);
  }

  .flag.reached .pennant {
    fill: var(--sn-lime);
    stroke: var(--sn-ink);
  }

  .flag.reached text {
    fill: var(--sn-ink);
  }

  .limb,
  .torso,
  .shoulders {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 7.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .shoulders {
    stroke-width: 8.5;
  }

  .head {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 8;
  }

  .bubble {
    position: absolute;
    top: 6px;
    left: 4px;
    max-width: 190px;
    padding: 7px 10px;
    border: 1px solid var(--sn-ink);
    background: var(--sn-white);
    font-size: 12px;
    line-height: 1.35;
    color: var(--sn-ink);
    pointer-events: none;
  }

  .bubble::after {
    content: '';
    position: absolute;
    right: 26px;
    bottom: -5px;
    width: 8px;
    height: 8px;
    background: var(--sn-white);
    border-bottom: 1px solid var(--sn-ink);
    border-right: 1px solid var(--sn-ink);
    transform: rotate(45deg);
  }

  @media (max-width: 700px) {
    .bubble {
      max-width: 160px;
    }
  }
</style>
