<script lang="ts">
  import { onMount } from 'svelte';
  import { subjectMotion } from './subject-motion.svelte';
  import Stick from './Stick.svelte';

  let host: HTMLDivElement;
  let visible = $state(false);
  let reduced = $state(false);
  let phase = $state(Math.PI / 2);
  const radius = 47;
  const circumference = 2 * Math.PI * radius;
  const progress = $derived((1 - Math.cos(phase)) / 2);
  const center = $derived(82 + circumference * progress);

  // During stance the shoe follows the same point on the rim as the wheel turns.
  const strideAngle = 0.56;
  const gait = $derived(progress * Math.PI / strideAngle);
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
    const kneeX = hipX + dx / 2 - bend * footY / distance;
    const kneeY = footY / 2 + bend * dx / distance;
    return 'M' + hipX + ' 0L' + kneeX + ' ' + kneeY + 'L' + footX + ' ' + footY;
  }

  onMount(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { reduced = media.matches; };
    sync();
    media.addEventListener('change', sync);
    const observer = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; });
    observer.observe(host);
    return () => { observer.disconnect(); media.removeEventListener('change', sync); };
  });

  $effect(() => {
    if (!visible || reduced || subjectMotion.paused) return;
    let previous = 0;
    let frame = requestAnimationFrame(advance);
    function advance(now: number) {
      if (previous) phase += Math.min(now - previous, 64) * 2 * Math.PI / 9800;
      previous = now;
      frame = requestAnimationFrame(advance);
    }
    return () => cancelAnimationFrame(frame);
  });
</script>

<div bind:this={host}>
  <svg viewBox="0 0 470 325" role="img" aria-label="Стикмен балансирует на колесе. За оборот колесо проходит расстояние, равное длине окружности.">
    <path class="track" d="M38 263H432" />
    <line class="distance" x1="82" y1="263" x2={center} y2="263" />
    <g transform="translate({center} 216)">
      <g transform="rotate({progress * 360})">
        <circle class="wheel" r={radius} />
        <path class="spokes" d="M0 -43V43M-43 0H43M-30 -30L30 30M-30 30L30 -30" />
        <circle class="hub" r="6" />
        <circle class="mark-point" cy={radius} r="5" />
      </g>
      <Stick armPaths={[balancingArm(-1), balancingArm(1)]} x={0} y={hipY} legPaths={[leg(0, -3), leg(0.5, 3)]} />
    </g>
    <g class="measure">
      <path d="M82 281v9m0-4H{82 + circumference}m0-5v9" />
      <text x={82 + circumference / 2} y="309">L = 2πr</text>
    </g>
  </svg>
</div>

<style>
  svg { display: block; width: 100%; height: auto; }
  .track, .measure path { fill: none; stroke: var(--sn-grid-strong); stroke-width: 1.4; }
  .distance { stroke: var(--sn-orange); stroke-width: 3; }
  .wheel { fill: var(--sn-paper-2); stroke: var(--sn-ink); stroke-width: 4; }
  .spokes { fill: none; stroke: var(--sn-muted); stroke-width: 1.5; }
  .hub { fill: var(--sn-ink); }
  .mark-point { fill: var(--sn-orange); }
  .measure text { fill: var(--sn-orange-ink); text-anchor: middle; font: 16px var(--sn-mono); }
</style>
