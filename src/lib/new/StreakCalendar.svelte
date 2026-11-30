<script lang="ts">
  import { onMount } from 'svelte';
  import { subjectMotion } from './subject-motion.svelte';
  import { plural } from '../plural';

  let {
    streak = 0,
    label = '',
  }: {
    streak?: number;
    label?: string;
  } = $props();

  let host: HTMLDivElement;
  let visible = $state(false);
  let reduced = $state(false);
  let clock = $state(0);
  let time = 0;

  const SHEET_X = 8;
  const SHEET_Y = 6;
  const SHEET_W = 314;
  const SHEET_H = 264;
  const GRID_X = 14;
  const GRID_Y = 80;
  const CELL_W = 43.14;
  const CELL_H = 30;
  const ROWS = 6;

  const FLOOR = 324;
  const HIP_Y = 270;
  const START_X = 328;
  const WALK_SPEED = 92;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDay = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const monthName = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(now);
  const monthTitle = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  const todayStart = new Date(year, month, todayDay).getTime();
  const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const cells = $derived.by(() => {
    const list = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const index = firstWeekday + day - 1;
      const diff = Math.round((todayStart - new Date(year, month, day).getTime()) / 86400000);
      const inStreak = diff >= 0 && diff < streak;
      const streakIndex = streak - diff;
      list.push({
        day,
        x: GRID_X + (index % 7) * CELL_W,
        y: GRID_Y + Math.floor(index / 7) * CELL_H,
        inStreak,
        today: day === todayDay,
        future: diff < 0,
        flag: inStreak && streakIndex > 0 && streakIndex % 5 === 0,
        ahead: !inStreak && diff < 0 && (streak - diff) % 5 === 0,
        order: inStreak ? streakIndex - 1 : 0,
      });
    }
    return list;
  });

  const todayCell = $derived(cells.find((cell) => cell.today) ?? { x: GRID_X, y: GRID_Y + 5 * CELL_H });
  const toFlag = $derived(5 - (streak % 5));

  const targetHip = $derived(Math.min(START_X, todayCell.x + CELL_W + 30));
  const walkDist = $derived(START_X - targetHip);
  const walkDur = $derived(walkDist / WALK_SPEED);
  const steps = $derived(Math.max(2, 2 * Math.round(walkDist / 76)));
  const stepLen = $derived(walkDist / steps);

  const T0 = 0.45;
  const T1 = $derived(T0 + walkDur);
  const T2 = $derived(T1 + 0.5);
  const T3 = $derived(T2 + 0.9);
  const T4 = $derived(T3 + 0.4);
  const T5 = $derived(T4 + 0.4);
  const T6 = $derived(T5 + walkDur);

  const lineStart = $derived({ x: todayCell.x + 7, y: todayCell.y + 7 });
  const lineCtrl = $derived({ x: todayCell.x + 22, y: todayCell.y + 16 });
  const lineEnd = $derived({ x: todayCell.x + 37, y: todayCell.y + 23 });
  const crossPath = $derived(
    `M${lineStart.x} ${lineStart.y}Q${lineCtrl.x} ${lineCtrl.y} ${lineEnd.x} ${lineEnd.y}`,
  );

  const clamp = (n: number, min: number, max: number) => (n < min ? min : n > max ? max : n);
  const ease = (q: number) => q * q * (3 - 2 * q);
  const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
  const f = (n: number) => Math.round(n * 10) / 10;

  type Pt = { x: number; y: number };

  /** две кости: начало → сустав → конец */
  function ik(a: Pt, b: Pt, l1: number, l2: number, bend: number): Pt {
    let dx = b.x - a.x;
    let dy = b.y - a.y;
    let d = Math.hypot(dx, dy);
    const min = Math.abs(l1 - l2) + 0.5;
    const max = l1 + l2 - 0.5;
    if (d > max) {
      dx *= max / d;
      dy *= max / d;
      d = max;
    } else if (d < min) {
      if (d < 0.001) {
        dx = 0;
        dy = min;
        d = min;
      } else {
        dx *= min / d;
        dy *= min / d;
        d = min;
      }
    }
    const ux = dx / d;
    const uy = dy / d;
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    return { x: a.x + ux * along - uy * h * bend, y: a.y + uy * along + ux * h * bend };
  }

  const path = (a: Pt, b: Pt, c: Pt) => `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}L${f(c.x)} ${f(c.y)}`;
  const line = (a: Pt, b: Pt) => `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`;

  /** шаг: стопа стоит, уезжает назад, затем переносится вперёд (локальные координаты) */
  function footPhase(p: number, len: number) {
    const half = len * 0.55;
    const stance = 0.55;
    if (p < stance) {
      const q = p / stance;
      return { dx: half - 2 * half * q, lift: 0 };
    }
    const q = (p - stance) / (1 - stance);
    const e = ease(q);
    return { dx: -half + 2 * half * e, lift: 6 * Math.sin(Math.PI * q) };
  }

  type Foot = { x: number; y: number };

  function walkState(
    t: number,
    from: number,
    to: number,
    face: number,
    phase0: number,
    tStart: number,
    ramp: number,
  ) {
    const wp = clamp((t - tStart) / walkDur, 0, 1);
    const dist = Math.abs(to - from) * wp;
    const hipX = from + face * dist;
    const cycle = phase0 + dist / (2 * stepLen);
    const hipY = HIP_Y + 2 * Math.cos(4 * Math.PI * cycle);
    const fl = footPhase(cycle % 1, stepLen);
    const fr = footPhase((cycle + 0.5) % 1, stepLen);
    const swing = Math.cos(2 * Math.PI * cycle);
    const sidesL = hipX - 15;
    const sidesR = hipX + 15;
    const walkL = hipX - 17 + face * (-7 * swing);
    const walkR = hipX + 17 + face * (10 * swing);
    return {
      hipX,
      hipY,
      leftFoot: { x: hipX + face * fl.dx, y: FLOOR - fl.lift },
      rightFoot: { x: hipX + face * fr.dx, y: FLOOR - fr.lift },
      handL: { x: lerp(sidesL, walkL, ramp), y: hipY - 4 },
      handR: { x: lerp(sidesR, walkR, ramp), y: hipY - 4 },
    };
  }

  function poseAt(t: number) {
    let hipX = START_X;
    let hipY = HIP_Y;
    let leftFoot: Foot = { x: hipX - 22, y: FLOOR };
    let rightFoot: Foot = { x: hipX + 22, y: FLOOR };
    let handL: Pt = { x: hipX - 15, y: hipY - 4 };
    let handR: Pt = { x: hipX + 15, y: hipY - 4 };
    let face = -1;
    let look = 0;
    let crossP = 0;

    if (t < T0) {
      hipX = START_X;
      hipY = HIP_Y + 0.35 * Math.sin(t * 1.3);
      const fl = footPhase(0, stepLen);
      const fr = footPhase(0.5, stepLen);
      leftFoot = { x: hipX - fl.dx, y: FLOOR };
      rightFoot = { x: hipX - fr.dx, y: FLOOR };
      handL = { x: hipX - 15, y: hipY - 4 };
      handR = { x: hipX + 15, y: hipY - 4 };
      face = -1;
    } else if (t < T1) {
      const ramp = Math.min(1, (t - T0) / 0.2);
      const st = walkState(t, START_X, targetHip, -1, 0, T0, ramp);
      hipX = st.hipX;
      hipY = st.hipY;
      leftFoot = st.leftFoot;
      rightFoot = st.rightFoot;
      handL = st.handL;
      handR = st.handR;
      face = -1;
    } else if (t < T2) {
      const q = ease((t - T1) / (T2 - T1));
      hipX = targetHip;
      hipY = HIP_Y;
      const fl = footPhase(0, stepLen);
      const fr = footPhase(0.5, stepLen);
      leftFoot = { x: hipX - fl.dx, y: FLOOR };
      rightFoot = { x: hipX - fr.dx, y: FLOOR };
      const walkL = hipX - 17 + 7;
      const walkR = hipX + 17 - 10;
      handL = { x: lerp(walkL, lineStart.x + 9, q), y: lerp(HIP_Y - 4, lineStart.y - 8, q) };
      handR = { x: lerp(walkR, hipX + 15, q), y: HIP_Y - 4 };
      face = -1;
      look = q;
    } else if (t < T3) {
      const e = ease((t - T2) / (T3 - T2));
      crossP = e;
      hipX = targetHip;
      hipY = HIP_Y;
      const fl = footPhase(0, stepLen);
      const fr = footPhase(0.5, stepLen);
      leftFoot = { x: hipX - fl.dx, y: FLOOR };
      rightFoot = { x: hipX - fr.dx, y: FLOOR };
      const tip = {
        x: (1 - e) * (1 - e) * lineStart.x + 2 * (1 - e) * e * lineCtrl.x + e * e * lineEnd.x,
        y: (1 - e) * (1 - e) * lineStart.y + 2 * (1 - e) * e * lineCtrl.y + e * e * lineEnd.y,
      };
      handL = { x: tip.x + 9, y: tip.y - 8 };
      handR = { x: hipX + 15, y: HIP_Y - 4 };
      face = -1;
      look = 1;
    } else if (t < T4) {
      const q = ease((t - T3) / (T4 - T3));
      hipX = targetHip;
      hipY = HIP_Y;
      const fl = footPhase(0, stepLen);
      const fr = footPhase(0.5, stepLen);
      leftFoot = { x: hipX - fl.dx, y: FLOOR };
      rightFoot = { x: hipX - fr.dx, y: FLOOR };
      const endL = { x: lineEnd.x + 9, y: lineEnd.y - 8 };
      handL = { x: lerp(endL.x, hipX - 15, q), y: lerp(endL.y, HIP_Y - 4, q) };
      handR = { x: hipX + 15, y: HIP_Y - 4 };
      face = -1;
      look = 1 - q;
      crossP = 1;
    } else if (t < T5) {
      const q = ease((t - T4) / (T5 - T4));
      hipX = targetHip;
      hipY = HIP_Y;
      face = lerp(-1, 1, q);
      const fl = footPhase(0, stepLen);
      const fr = footPhase(0.5, stepLen);
      const lift = 1.2 * Math.sin(Math.PI * q);
      leftFoot = { x: lerp(hipX - fl.dx, hipX + fr.dx, q), y: FLOOR - lift };
      rightFoot = { x: lerp(hipX - fr.dx, hipX + fl.dx, q), y: FLOOR - lift };
      handL = { x: lerp(hipX - 15, hipX - 17 + 7, q), y: HIP_Y - 4 };
      handR = { x: lerp(hipX + 15, hipX + 17 - 10, q), y: HIP_Y - 4 };
      look = 0;
      crossP = 1;
    } else if (t < T6) {
      const st = walkState(t, targetHip, START_X, 1, 0.5, T5, 1);
      hipX = st.hipX;
      hipY = st.hipY;
      leftFoot = st.leftFoot;
      rightFoot = st.rightFoot;
      handL = st.handL;
      handR = st.handR;
      face = 1;
      crossP = 1;
    } else {
      hipX = START_X;
      hipY = HIP_Y + 0.35 * Math.sin(t * 1.3);
      const fl = footPhase(0.5, stepLen);
      const fr = footPhase(0, stepLen);
      leftFoot = { x: hipX + fl.dx, y: FLOOR };
      rightFoot = { x: hipX + fr.dx, y: FLOOR };
      const settle = clamp((t - T6) / 0.3, 0, 1);
      handL = { x: lerp(hipX - 10, hipX - 15, settle), y: hipY - 4 };
      handR = { x: lerp(hipX + 7, hipX + 15, settle), y: hipY - 4 };
      face = 1;
      look = 0;
      crossP = 1;
    }

    const neck: Pt = { x: hipX + face - look * 1.5, y: hipY - 46 };
    const head: Pt = { x: hipX + face * 4 - look * 2, y: hipY - 60 + look };
    const shoulderL: Pt = { x: hipX - 17, y: hipY - 46 };
    const shoulderR: Pt = { x: hipX + 17, y: hipY - 48 };
    const hipL: Pt = { x: hipX - 6, y: hipY };
    const hipR: Pt = { x: hipX + 6, y: hipY };

    const kneeL = ik(hipL, leftFoot, 30, 30, -face);
    const kneeR = ik(hipR, rightFoot, 30, 30, -face);
    const elbowL = ik(shoulderL, handL, 22, 22, -1);
    const elbowR = ik(shoulderR, handR, 22, 22, 1);

    const tip: Pt = { x: handL.x - 9, y: handL.y + 8 };
    const mdx = tip.x - handL.x;
    const mdy = tip.y - handL.y;
    const mlen = Math.hypot(mdx, mdy) || 1;
    const mux = mdx / mlen;
    const muy = mdy / mlen;
    const tipBase: Pt = { x: tip.x - mux * 4, y: tip.y - muy * 4 };
    const grip: Pt = { x: -muy * 4.5, y: mux * 4.5 };

    const handAngle = Math.atan2(handR.y - elbowR.y, handR.x - elbowR.x);
    const palm = { x: Math.cos(handAngle + Math.PI / 2) * 3.5, y: Math.sin(handAngle + Math.PI / 2) * 3.5 };

    return {
      headX: head.x,
      headY: head.y,
      paths: {
        leftLeg: path(hipL, kneeL, leftFoot),
        leftFoot: line(leftFoot, { x: leftFoot.x + face * 9, y: leftFoot.y }),
        rightLeg: path(hipR, kneeR, rightFoot),
        rightFoot: line(rightFoot, { x: rightFoot.x + face * 9, y: rightFoot.y }),
        pelvis: line(hipL, hipR),
        spine: line(neck, { x: hipX, y: hipY }),
        shoulders: line(shoulderL, shoulderR),
        leftArm: path(shoulderL, elbowL, handL),
        leftHand: line(
          { x: handL.x - grip.x, y: handL.y - grip.y },
          { x: handL.x + grip.x, y: handL.y + grip.y },
        ),
        rightArm: path(shoulderR, elbowR, handR),
        rightHand: line(
          { x: handR.x - palm.x, y: handR.y - palm.y },
          { x: handR.x + palm.x, y: handR.y + palm.y },
        ),
        markerBody: line(handL, tipBase),
        markerTip: line(tipBase, tip),
      },
      crossOffset: 100 * (1 - crossP),
    };
  }

  const pose = $derived(poseAt(reduced || subjectMotion.paused ? T6 + 0.6 : clock));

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
      media.removeEventListener('change', sync);
      observer.disconnect();
    };
  });

  $effect(() => {
    if (!visible || reduced || subjectMotion.paused) return;
    let previous = 0;
    let frame = requestAnimationFrame(advance);
    function advance(nowMs: number) {
      if (previous) {
        const dt = Math.min(nowMs - previous, 64) / 1000;
        time += dt;
        clock = time;
      }
      previous = nowMs;
      frame = requestAnimationFrame(advance);
    }
    return () => cancelAnimationFrame(frame);
  });
</script>

<div bind:this={host} class="sn-streak-calendar" class:still={reduced || subjectMotion.paused}>
  <svg
    viewBox="0 0 360 340"
    fill="none"
    role="img"
    aria-label={label || `Календарь серии: отмечено ${streak} дней, стикмен перечёркивает сегодняшнюю дату маркером.`}
  >
    <!-- календарь -->
    <g class="sheet">
      <rect class="sheet-shadow" x={SHEET_X + 3} y={SHEET_Y + 3} width={SHEET_W} height={SHEET_H} />
      <rect class="sheet-paper" x={SHEET_X} y={SHEET_Y} width={SHEET_W} height={SHEET_H} />
      <text class="month" x="22" y="40">{monthTitle}</text>
      <text class="year" x="22" y="56">{year}</text>
      <text class="next-flag" x="316" y="40">флажок через {toFlag} {plural(toFlag, ['день', 'дня', 'дней'])}</text>
      <path class="divider" d="M22 64H308" />
      {#each weekdays as w, i (w)}
        <text class="weekday" x={35.57 + i * CELL_W} y="74">{w}</text>
      {/each}

      {#each Array.from({ length: ROWS * 7 }, (_, i) => i) as i (i)}
        <rect class="cell" x={GRID_X + (i % 7) * CELL_W + 0.5} y={GRID_Y + Math.floor(i / 7) * CELL_H + 0.5} width={CELL_W - 1} height={CELL_H - 1} />
      {/each}

      {#each cells as cell (cell.day)}
        <text
          class="day"
          class:dim={cell.future}
          x={cell.x + 4}
          y={cell.y + 13}
        >{cell.day}</text>

        {#if cell.today}
          <rect class="today" x={cell.x + 0.8} y={cell.y + 0.8} width={CELL_W - 1.6} height={CELL_H - 1.6} />
        {:else if cell.inStreak}
          <g transform={`translate(${f(cell.x + 7)} ${f(cell.y + 22)})`}>
            <g class="check" style="animation-delay: {Math.min(1.3, 0.1 + cell.order * 0.05)}s">
              <path d="M0 0l3 3 6-8" />
            </g>
          </g>
        {/if}

        {#if cell.flag}
          <g transform={`translate(${cell.x} ${cell.y})`}>
            <g class="flag" style="animation-delay: {Math.min(1.3, 0.1 + cell.order * 0.05) + 0.08}s">
              <path class="pole" d="M35 3V10" />
              <path class="pennant" d="M35 3L42 6.5 35 10Z" />
            </g>
          </g>
        {:else if cell.ahead}
          <g transform={`translate(${cell.x} ${cell.y})`}>
            <g class="flag ahead">
              <path class="pole" d="M35 3V10" />
              <path class="pennant" d="M35 3L42 6.5 35 10Z" />
            </g>
          </g>
        {/if}
      {/each}
    </g>

    <!-- перечёркнутая дата -->
    <path
      class="cross-line"
      d={crossPath}
      pathLength="100"
      stroke-dasharray="100"
      stroke-dashoffset={pose.crossOffset}
    />

    <!-- пол -->
    <path class="floor" d="M20 324H340" />

    <!-- стикмен -->
    <g class="person">
      <path class="limb far" d={pose.paths.leftLeg} />
      <path class="limb far" d={pose.paths.leftFoot} />
      <path class="limb far" d={pose.paths.leftArm} />
      <path class="limb far" d={pose.paths.leftHand} />
      <path class="marker-body" d={pose.paths.markerBody} />
      <path class="marker-tip" d={pose.paths.markerTip} />
      <path class="limb" d={pose.paths.pelvis} />
      <path class="limb" d={pose.paths.rightLeg} />
      <path class="limb" d={pose.paths.rightFoot} />
      <path class="torso" d={pose.paths.spine} />
      <path class="limb" d={pose.paths.shoulders} />
      <path class="limb" d={pose.paths.rightArm} />
      <path class="limb" d={pose.paths.rightHand} />
      <circle class="head" cx={pose.headX} cy={pose.headY} r="11" />
    </g>
  </svg>
</div>

<style>
  .sn-streak-calendar {
    display: block;
    width: 100%;
    max-width: 420px;
  }

  .sn-streak-calendar svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: hidden;
  }

  .sheet-shadow {
    fill: var(--sn-paper-2);
  }

  .sheet-paper {
    fill: var(--sn-white);
    stroke: var(--sn-ink);
    stroke-width: 1.6;
  }

  .month {
    fill: var(--sn-ink);
    font: 700 20px var(--sn-display);
  }

  .year {
    fill: var(--sn-dim);
    font: 8px var(--sn-mono);
  }

  .next-flag {
    fill: var(--sn-ink);
    font: 9px var(--sn-mono);
    text-anchor: end;
  }

  .divider {
    stroke: var(--sn-grid);
    stroke-width: 1.1;
  }

  .weekday {
    fill: var(--sn-dim);
    font: 7.5px var(--sn-mono);
    text-anchor: middle;
  }

  .cell {
    fill: none;
    stroke: var(--sn-grid);
    stroke-width: 0.8;
  }

  .day {
    fill: var(--sn-ink);
    font: 12px var(--sn-mono);
  }

  .day.dim {
    fill: var(--sn-grid-strong);
  }

  .today {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 1.6;
  }

  .check path {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .check,
  .flag {
    transform-box: fill-box;
    transform-origin: center;
  }

  .flag .pole {
    stroke: var(--sn-ink);
    stroke-width: 1.2;
    stroke-linecap: round;
  }

  .flag .pennant {
    fill: var(--sn-lime);
    stroke: var(--sn-ink);
    stroke-width: 1;
    stroke-linejoin: round;
  }

  .flag.ahead {
    animation: none;
  }

  .flag.ahead .pole {
    stroke: var(--sn-grid-strong);
  }

  .flag.ahead .pennant {
    fill: none;
    stroke: var(--sn-grid-strong);
    stroke-width: 1;
  }

  .check {
    animation: check-in 0.28s both;
  }

  .flag {
    animation: flag-in 0.3s both;
  }

  .still .check,
  .still .flag {
    animation: none !important;
  }

  .cross-line {
    stroke: var(--sn-ink);
    stroke-width: 2.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .floor {
    stroke: var(--sn-grid-strong);
    stroke-width: 1.6;
    stroke-linecap: round;
  }

  .limb,
  .torso {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 6.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .limb.far {
    stroke-width: 5;
  }

  .head {
    fill: var(--sn-paper);
    stroke: var(--sn-ink);
    stroke-width: 5;
  }

  .marker-body {
    stroke: var(--sn-lime);
    stroke-width: 4.5;
    stroke-linecap: round;
  }

  .marker-tip {
    stroke: var(--sn-ink);
    stroke-width: 2.4;
    stroke-linecap: round;
  }

  @keyframes check-in {
    0% {
      opacity: 0;
      transform: scale(0.4);
    }
    70% {
      opacity: 1;
      transform: scale(1.15);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes flag-in {
    0% {
      opacity: 0;
      transform: scale(0.3);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }
</style>
