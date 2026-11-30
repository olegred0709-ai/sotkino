<script lang="ts">
  import { onMount } from 'svelte';
  import { subjectMotion } from './subject-motion.svelte';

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

  let host: SVGSVGElement;
  let visible = $state(false);
  let reduced = $state(false);
  let clock = $state(0);
  let headDrop = $state(0);
  let time = 0;

  type Pt = { x: number; y: number };
  /** правое плечо: от него тянется пишущая рука */
  const SHOULDER: Pt = { x: 200, y: 102 };
  const UPPER = 62;
  const FORE = 72;

  /* ── рукописные «слова» на странице ───────────────────────────────────── */

  function scribble(x: number, y: number, w: number, seed: number): string {
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const letters = Math.max(2, Math.round(w / 4.6));
    const lw = w / letters;
    const f = (n: number) => Math.round(n * 10) / 10;
    let cx = x;
    let d = `M${f(cx)} ${f(y)}`;
    for (let i = 0; i < letters; i++) {
      const tall = rnd() > 0.68;
      const h = (tall ? 4.6 : 2.4) + rnd() * 1.2;
      const peak = cx + lw * (0.34 + rnd() * 0.16);
      const end = cx + lw;
      d += `C${f(cx + lw * 0.08)} ${f(y - h)} ${f(peak)} ${f(y - h)} ${f(peak)} ${f(y - h * 0.28)}`;
      d += `C${f(peak + lw * 0.12)} ${f(y + h * 0.5)} ${f(end - lw * 0.12)} ${f(y + h * 0.28)} ${f(end)} ${f(y)}`;
      cx = end;
    }
    d += `C${f(cx + 1.4)} ${f(y - 2.6)} ${f(cx + 3)} ${f(y - 0.4)} ${f(cx + 3.6)} ${f(y + 0.6)}`;
    return d;
  }

  type Spec = { x: number; y: number; w: number; break?: boolean };
  const SPECS: Spec[] = [
    { x: 288, y: 142, w: 12 },
    { x: 302, y: 142, w: 12 },
    { x: 316, y: 142, w: 10, break: true },
    { x: 288, y: 158, w: 11 },
    { x: 301, y: 158, w: 13 },
    { x: 316, y: 158, w: 9, break: true },
    { x: 288, y: 174, w: 14 },
    { x: 304, y: 174, w: 12 },
    { x: 318, y: 174, w: 8 },
  ];

  type Word = Spec & { d: string; start: number; dur: number };
  const words: Word[] = [];
  {
    let cursor = 0.9;
    SPECS.forEach((spec, i) => {
      const dur = 0.2 + spec.w * 0.042;
      words.push({ ...spec, d: scribble(spec.x, spec.y, spec.w, 11 + i * 37), start: cursor, dur });
      cursor += dur + (spec.break ? 0.5 : 0.26);
    });
  }
  const last = words[words.length - 1];
  const WRITE_END = last.start + last.dur;
  const CYCLE = WRITE_END + 3.8;

  const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

  /** где сейчас кончик ручки: пишет слово или поднимается к следующему */
  function nibAt(t: number) {
    const first = words[0];
    if (t < first.start) {
      return { x: first.x, y: first.y - 2.8, writing: false };
    }
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (t <= w.start + w.dur) {
        const p = clamp01((t - w.start) / w.dur);
        const letters = Math.max(3, Math.round(w.w / 4));
        const wobble = Math.sin(p * letters * Math.PI * 2);
        return { x: w.x + p * w.w, y: w.y + wobble * 1.2, writing: true };
      }
      const next = words[i + 1];
      if (next && t < next.start) {
        const q = (t - (w.start + w.dur)) / (next.start - (w.start + w.dur));
        const e = q * q * (3 - 2 * q);
        const lift = Math.sin(Math.PI * q) * 3.6;
        return {
          x: w.x + w.w + (next.x - (w.x + w.w)) * e,
          y: w.y + (next.y - w.y) * e - lift,
          writing: false,
        };
      }
    }
    const rest = t - WRITE_END;
    const lift = Math.min(2.6, rest * 1.6);
    return { x: last.x + last.w + Math.sin(rest * 1.1) * 0.8, y: last.y - lift, writing: false };
  }

  /** две кости: плечо → локоть → кисть; локоть уходит вниз, к столу */
  function armTo(s: Pt, w: Pt) {
    const dx = w.x - s.x;
    const dy = w.y - s.y;
    const d = Math.max(Math.abs(UPPER - FORE) + 2, Math.min(UPPER + FORE - 1, Math.hypot(dx, dy)));
    const ux = dx / d;
    const uy = dy / d;
    const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
    return {
      ex: s.x + ux * a - uy * h,
      ey: s.y + uy * a + ux * h,
    };
  }

  const t = $derived(reduced ? WRITE_END : clock);
  const nib = $derived(nibAt(t));
  const wrist = $derived({ x: nib.x - 20, y: nib.y - 14 });
  const elbow = $derived(armTo(SHOULDER, wrist));
  const breathe = $derived(0.5 * Math.sin((t / 4.9) * Math.PI * 2));

  /** ручка: тонкий корпус с лаймовым акцентом, как инструменты в сценках */
  const penPath = $derived.by(() => {
    const dx = nib.x - wrist.x;
    const dy = nib.y - wrist.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const f = (n: number) => Math.round(n * 10) / 10;
    return `M${f(wrist.x + nx * 3)} ${f(wrist.y + ny * 3)}L${f(nib.x + nx * 0.7)} ${f(nib.y + ny * 0.7)}L${f(nib.x)} ${f(nib.y)}L${f(nib.x - nx * 0.7)} ${f(nib.y - ny * 0.7)}L${f(wrist.x - nx * 3)} ${f(wrist.y - ny * 3)}Z`;
  });

  const ink = $derived(
    words.map((w) => {
      const p = clamp01((t - w.start) / w.dur);
      const fade = t < CYCLE - 1 ? 1 : clamp01((CYCLE - 0.15 - t) / 0.85);
      return { d: w.d, offset: 100 - p * 100, opacity: p > 0 ? fade : 0 };
    }),
  );

  const f = (n: number) => Math.round(n * 10) / 10;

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

  $effect(() => {
    if (!visible || reduced || subjectMotion.paused) return;
    let previous = 0;
    let frame = requestAnimationFrame(advance);
    function advance(now: number) {
      if (previous) {
        const dt = Math.min(now - previous, 64) / 1000;
        time = (time + dt) % CYCLE;
        clock = time;
        const target = nibAt(time).writing ? 1.8 : 0;
        headDrop += (target - headDrop) * Math.min(1, dt * 3.4);
        headDrop += Math.sin((time / 6.1) * Math.PI * 2) * 0.12;
      }
      previous = now;
      frame = requestAnimationFrame(advance);
    }
    return () => cancelAnimationFrame(frame);
  });
</script>

<svg
  bind:this={host}
  class="sn-desk-writer {extra}"
  viewBox="0 0 360 270"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:height={height}
  style:width={width}
>
  {#if label}<title>{label}</title>{/if}

  <g class="scene">
    <!-- стол: видим поверх плеча, край ближе к нам -->
    <g class="prop">
      <path d="M200 188H350" stroke-width="2.8" />
      <path d="M252 192V258" stroke-width="2.8" />
      <path d="M344 192V258" stroke-width="2.8" />
    </g>

    <!-- раскрытая тетрадь -->
    <g class="notebook">
      <path d="M216 128H326L340 184H202Z" stroke-width="2.6" />
      <path d="M276 126.5V183.5" stroke-width="1.8" opacity="0.35" />
      <g class="guide">
        <path d="M208 142H270" />
        <path d="M208 158H270" />
        <path d="M208 174H270" />
        <path d="M284 142H327" />
        <path d="M284 158H330" />
        <path d="M284 174H333" />
      </g>
    </g>

    <!-- написанное: буквы проявляются вслед за кончиком ручки -->
    <g class="ink">
      {#each ink as w, i (i)}
        <path
          d={w.d}
          pathLength="100"
          stroke-dasharray="100"
          stroke-dashoffset={w.offset}
          opacity={w.opacity}
        />
      {/each}
    </g>

    <!-- спина и плечи: смотрим из-за спины -->
    <g transform="translate(0 {f(breathe)})">
      <path class="torso" d="M148 210L164 94" stroke-width="12" />
      <path class="torso" d="M112 96L204 102" stroke-width="11" />

      <!-- дальняя рука видна сбоку, за корпусом -->
      <path class="limb" d="M110 96L96 134L102 170" stroke-width="8.5" />

      <!-- пишущая рука -->
      <path class="limb" d={`M200 102L${f(elbow.ex)} ${f(elbow.ey)}`} stroke-width="8.5" />
      <path class="limb" d={`M${f(elbow.ex)} ${f(elbow.ey)}L${f(wrist.x)} ${f(wrist.y)}`} stroke-width="8" />

      <path class="pen" d={penPath} />
      <circle class="nib" cx={f(nib.x)} cy={f(nib.y)} r="1.3" />

      <g transform="translate(0 {f(headDrop)})">
        <circle class="head" cx="160" cy="54" r="27" stroke-width="9" />
      </g>
    </g>

    <!-- спинка стула ближе к нам -->
    <g class="prop">
      <path d="M110 208H206" stroke-width="5" />
      <path d="M116 208V216" stroke-width="3" />
      <path d="M200 208V216" stroke-width="3" />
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

  .scene {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .prop {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .limb,
  .torso {
    stroke: var(--sn-ink);
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .head {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .notebook {
    fill: var(--sn-white);
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .guide {
    stroke: var(--sn-grid-strong);
    stroke-width: 1.2;
    stroke-linecap: round;
  }

  .ink path {
    stroke: var(--sn-ink);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .pen {
    fill: var(--sn-lime);
    stroke: var(--sn-ink);
    stroke-width: 1.3;
    stroke-linejoin: round;
  }

  .nib {
    fill: var(--sn-ink);
    stroke: none;
  }
</style>
