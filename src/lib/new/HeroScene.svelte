<script lang="ts">
  import { onMount } from 'svelte';
  import { subjectMotion } from './subject-motion.svelte';
  import Stick from './Stick.svelte';

  let host: HTMLDivElement;
  let visible = $state(false);
  let reduced = $state(false);
  let phase = $state(Math.PI / 2);
  let clock = $state(0);
  const radius = 47;
  const circumference = 2 * Math.PI * radius;
  const progress = $derived((1 - Math.cos(phase)) / 2);
  const center = $derived(82 + circumference * progress);

  // During stance the shoe follows the same point on the rim as the wheel turns.
  const strideAngle = 0.56;
  const gait = $derived((progress * Math.PI) / strideAngle);
  const hipY = $derived(-87 + 1.6 * Math.cos(4 * Math.PI * gait));

  function balancingArm(side: number): string {
    const swing = side * Math.cos(2 * Math.PI * gait);
    const shoulderX = side * 5;
    const upperAngle = 0.48 + 0.13 * swing;
    const foreAngle = upperAngle - 0.45;
    const elbowX = shoulderX + side * 23 * Math.cos(upperAngle);
    const elbowY = -41 + 23 * Math.sin(upperAngle);
    const handX = elbowX + side * 21 * Math.cos(foreAngle);
    const handY = elbowY + 21 * Math.sin(foreAngle);
    return 'M' + shoulderX + ' -41L' + elbowX + ' ' + elbowY + 'L' + handX + ' ' + handY;
  }

  function leg(offset: number, hipX: number): string {
    const cycle = (gait + offset) % 1;
    const stance = cycle < 0.5;
    const fraction = stance ? cycle * 2 : (cycle - 0.5) * 2;
    const angle = strideAngle * (stance ? fraction - 0.5 : 0.5 - fraction);
    const footX = radius * Math.sin(angle);
    const lift = stance ? 0 : 9 * Math.sin(Math.PI * fraction) ** 2;
    const footY = -radius * Math.cos(angle) - hipY - lift - 2;
    const dx = footX - hipX;
    const distance = Math.hypot(dx, footY);
    const bend = Math.sqrt(Math.max(0, 22 ** 2 - distance ** 2 / 4));
    const kneeX = hipX + dx / 2 - (bend * footY) / distance;
    const kneeY = footY / 2 + (bend * dx) / distance;
    return 'M' + hipX + ' 0L' + kneeX + ' ' + kneeY + 'L' + footX + ' ' + footY;
  }

  /* ── помощники, которые толкают колесо ───────────────────────────────── */

  const ground = 47;
  const stepSeconds = 0.82;
  const handSeconds = 2.7;

  type Pt = [number, number];

  /** двухзвенная конечность: бедро/плечо → сустав → стопа/кисть */
  function limb(a: Pt, b: Pt, seg: number, bend: number): string {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const distance = Math.max(1, Math.hypot(dx, dy));
    const k = Math.sqrt(Math.max(0, seg * seg - (distance * distance) / 4));
    const mx = (a[0] + b[0]) / 2 - (bend * k * dy) / distance;
    const my = (a[1] + b[1]) / 2 + (bend * k * dx) / distance;
    const f = (n: number) => Math.round(n * 10) / 10;
    return `M${f(a[0])} ${f(a[1])}L${f(mx)} ${f(my)}L${f(b[0])} ${f(b[1])}`;
  }

  /** шаг: стопа стоит на полу и уезжает назад, затем переносится вперёд */
  function foot(side: number, p: number): Pt {
    const cycle = ((p % 1) + 1) % 1;
    const stance = cycle < 0.55;
    const fraction = stance ? cycle / 0.55 : (cycle - 0.55) / 0.45;
    const dx = stance ? 12 * (1 - 2 * fraction) : 12 * (2 * fraction - 1);
    const lift = stance ? 0 : 7 * Math.sin(Math.PI * fraction);
    return [side * 66 + dx, ground - lift];
  }

  /**
   * Кисть «перебирает» покрышку: хватает шину, едет вместе с вращением,
   * отпускает и по воздуху возвращается к началу дуги.
   * Угол 0° — верх колеса, положительное направление — по часовой стрелке.
   */
  function handArm(side: number, phase: number, shoulder: Pt): string {
    const cycle = ((phase % 1) + 1) % 1;
    const grip = 0.58;
    const start = -80;
    const span = 58;
    let deg: number;
    let r: number;

    if (cycle < grip) {
      // рука на шине: точка едет вместе с колесом
      deg = start + span * (cycle / grip);
      r = radius + 3;
    } else {
      // возврат: кисть поднимается над колесом и идёт назад
      const q = (cycle - grip) / (1 - grip);
      const eased = q * q * (3 - 2 * q);
      deg = start + span - span * eased;
      r = radius + 3 + 14 * Math.sin(Math.PI * q);
    }

    const angle = ((deg * Math.PI) / 180) * -side;
    const hand: Pt = [Math.sin(angle) * r, -Math.cos(angle) * r];
    return limb(shoulder, hand, 23, -side);
  }

  function pusher(side: number, time: number) {
    const step = time / stepSeconds;
    const push = Math.sin((time / 2.4) * Math.PI * 2);
    const hip: Pt = [side * 66, -6];
    const shoulder: Pt = [side * (58 - push * 2), -34];
    const head: Pt = [side * 56, -53];

    // две кисти в противофазе: одна держит шину, вторая возвращается
    const handPhase = time / handSeconds;

    return {
      legs: [
        limb(hip, foot(side, step), 28, side),
        limb(hip, foot(side, step + 0.5), 28, side),
      ],
      torso: `M${hip[0]} ${hip[1]}L${shoulder[0]} ${shoulder[1]}`,
      arms: [handArm(side, handPhase, shoulder), handArm(side, handPhase + 0.5, shoulder)],
      head,
    };
  }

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
        const dt = Math.min(now - previous, 64);
        phase += (dt * 2 * Math.PI) / 9800;
        clock += dt / 1000;
      }
      previous = now;
      frame = requestAnimationFrame(advance);
    }
    return () => cancelAnimationFrame(frame);
  });
</script>

<div bind:this={host}>
  <svg
    viewBox="0 45 470 280"
    role="img"
    aria-label="Стикмен балансирует на колесе, двое помощников толкают колесо вперёд и назад. За оборот колесо проходит расстояние, равное длине окружности."
  >
    <path class="track" d="M20 263H458" />
    <line class="distance" x1="82" y1="263" x2={center} y2="263" />
    <g transform="translate({center} 216)">
      <g transform="rotate({progress * 360})">
        <circle class="wheel" r={radius} />
        <path class="spokes" d="M0 -43V43M-43 0H43M-30 -30L30 30M-30 30L30 -30" />
        <circle class="hub" r="6" />
        <circle class="mark-point" cy={radius} r="5" />
      </g>

      {#each [-1, 1] as side (side)}
        {@const p = pusher(side, clock)}
        <g class="pusher">
          {#each p.legs as d}
            <path class="limb" d={d} />
          {/each}
          <path class="limb" d={p.torso} />
          {#each p.arms as d}
            <path class="limb" d={d} />
          {/each}
          <circle class="head" cx={p.head[0]} cy={p.head[1]} r="13" />
        </g>
      {/each}

      <Stick armPaths={[balancingArm(-1), balancingArm(1)]} x={0} y={hipY} legPaths={[leg(0, -3), leg(0.5, 3)]} />
    </g>
    <g class="measure">
      <path d="M82 281v9m0-4H{82 + circumference}m0-5v9" />
      <text x={82 + circumference / 2} y="309">L = 2πr</text>
    </g>
  </svg>
</div>

<style>
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .track,
  .measure path {
    fill: none;
    stroke: var(--sn-grid-strong);
    stroke-width: 1.4;
  }
  .distance {
    stroke: var(--sn-orange);
    stroke-width: 3;
  }
  .wheel {
    fill: var(--sn-paper-2);
    stroke: var(--sn-ink);
    stroke-width: 4;
  }
  .spokes {
    fill: none;
    stroke: var(--sn-muted);
    stroke-width: 1.5;
  }
  .hub {
    fill: var(--sn-ink);
  }
  .mark-point {
    fill: var(--sn-orange);
  }
  .measure text {
    fill: var(--sn-orange-ink);
    text-anchor: middle;
    font: 16px var(--sn-mono);
  }
  .limb {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 5.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .head {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 5.5;
  }
</style>
