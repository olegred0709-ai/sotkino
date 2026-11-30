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
  let hostW = $state(360);
  let visible = $state(false);
  let reduced = $state(false);
  let clock = $state(0);
  let time = 0;
  let bubble = $state('');
  let hideTimer: number | undefined;
  let phraseIndex = Math.floor(Math.random() * 3);

  const SHEET_X = 10;
  const SHEET_Y = 10;
  const SHEET_W = 288;
  const SHEET_H = 190;
  const GRID_X = 26;
  const GRID_Y = 78;
  const CELL_W = 38;
  const CELL_H = 18;
  const ROWS = 6;

  const FLOOR = 246;
  const HIP_Y = 182;
  const START_X = 312;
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

  const targetHip = $derived(todayCell.x + CELL_W / 2 + 20);
  const walkDist = $derived(START_X - targetHip);
  const walkDur = $derived(walkDist / WALK_SPEED);
  const steps = $derived(Math.max(2, 2 * Math.round(walkDist / 76)));
  const stepLen = $derived(walkDist / steps);
  const T0 = 0.45;
  const T1 = $derived(T0 + walkDur);
  const T2 = $derived(T1 + 0.5);
  const T3 = $derived(T2 + 0.9);
  const T4 = $derived(T3 + 0.4);

  const lineStart = $derived({ x: todayCell.x + 6, y: todayCell.y + 4 });
  const lineCtrl = $derived({ x: todayCell.x + 19, y: todayCell.y + 10 });
  const lineEnd = $derived({ x: todayCell.x + 32, y: todayCell.y + 14 });
  const crossPath = $derived(
    `M${lineStart.x} ${lineStart.y}Q${lineCtrl.x} ${lineCtrl.y} ${lineEnd.x} ${lineEnd.y}`,
  );

  function phrasePools() {
    const day = plural(streak, ['день', 'дня', 'дней']);
    return {
      start: [
        'Сегодняшний день отмечен. Осталось начать.',
        'Один отмеченный день — уже не пустой календарь.',
        'Первый день не обязан быть продуктивным. Достаточно начать.',
      ],
      low: [
        `${streak} ${day} подряд — это уже не ноль.`,
        'Не гонись за серией. Просто вернись завтра.',
        'Одна отметка в день. Больше и не нужно.',
      ],
      mid: [
        'Первый флажок в календаре. Следующий — через пять дней.',
        'Пять отметок подряд — это уже ритм, а не случайность.',
        'Смотри на следующую отметку, а не на весь месяц.',
      ],
      high: [
        `${streak} ${day} подряд. Это уже не случайность.`,
        'Ты не гонишься за рекордом. Ты просто не пропускаешь.',
        'Календарь длинный. Отмечать каждый день спокойнее, чем кажется.',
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

  /** шаг: стопа стоит, уезжает назад, затем переносится вперёд */
  function footPhase(p: number, len: number) {
    const stance = 0.55;
    if (p < stance) {
      const q = p / stance;
      return { dx: -len * 0.55 + len * 1.1 * q, lift: 0 };
    }
    const q = (p - stance) / (1 - stance);
    const e = ease(q);
    return { dx: len * 0.55 - len * 1.1 * e, lift: 6 * Math.sin(Math.PI * q) };
  }

  type Foot = { x: number; y: number };

  /** вся поза в момент времени t */
  function poseAt(t: number) {
    const walking = t >= T0 && t < T1;
    const settling = t >= T1 && t < T2;
    const crossing = t >= T2 && t < T3;
    const lowering = t >= T3 && t < T4;

    let hipX = START_X;
    let hipY = HIP_Y;
    let leftFoot: Foot = { x: hipX - 18, y: FLOOR };
    let rightFoot: Foot = { x: hipX + 15, y: FLOOR };
    let handL: Pt = { x: hipX - 15, y: hipY + 2 };
    let handR: Pt = { x: hipX + 15, y: hipY + 2 };
    let look = 0;
    let crossP = 0;

    if (walking) {
      const wp = (t - T0) / walkDur;
      const dist = walkDist * wp;
      hipX = START_X - dist;
      const cycle = dist / (2 * stepLen);
      hipY = HIP_Y + 2 * Math.cos(4 * Math.PI * cycle);
      const fl = footPhase(cycle % 1, stepLen);
      const fr = footPhase((cycle + 0.5) % 1, stepLen);
      leftFoot = { x: hipX + fl.dx, y: FLOOR - fl.lift };
      rightFoot = { x: hipX + fr.dx, y: FLOOR - fr.lift };
      const swing = Math.cos(2 * Math.PI * cycle);
      const ramp = Math.min(1, (t - T0) / 0.2);
      handL = { x: hipX - 15 + (7 * swing - 2) * ramp, y: hipY + 2 };
      handR = { x: hipX + 15 + (2 - 10 * swing) * ramp, y: hipY + 2 };
    } else if (settling) {
      const q = ease((t - T1) / (T2 - T1));
      hipX = targetHip;
      const dist = walkDist;
      const cycle = dist / (2 * stepLen);
      const endHipY = HIP_Y + 2 * Math.cos(4 * Math.PI * cycle);
      hipY = lerp(endHipY, HIP_Y, q);
      const fl = footPhase(cycle % 1, stepLen);
      const fr = footPhase((cycle + 0.5) % 1, stepLen);
      leftFoot = { x: hipX + fl.dx, y: FLOOR };
      rightFoot = { x: lerp(hipX + fr.dx, hipX + fr.dx, q), y: lerp(FLOOR - fr.lift, FLOOR, q) };
      const swing = Math.cos(2 * Math.PI * cycle);
      const walkL = { x: hipX - 17 + 7 * swing, y: endHipY + 2 };
      const walkR = { x: hipX + 17 - 10 * swing, y: endHipY + 2 };
      const startL = { x: lineStart.x + 9, y: lineStart.y - 8 };
      handL = { x: lerp(walkL.x, startL.x, q), y: lerp(walkL.y, startL.y, q) };
      handR = { x: lerp(walkR.x, hipX + 15, q), y: lerp(walkR.y, HIP_Y + 2, q) };
      look = q;
    } else if (crossing) {
      const q = (t - T2) / (T3 - T2);
      crossP = ease(q);
      hipX = targetHip;
      hipY = HIP_Y;
      const dist = walkDist;
      const cycle = dist / (2 * stepLen);
      const fl = footPhase(cycle % 1, stepLen);
      const fr = footPhase((cycle + 0.5) % 1, stepLen);
      leftFoot = { x: hipX + fl.dx, y: FLOOR };
      rightFoot = { x: hipX + fr.dx, y: FLOOR };
      const u = crossP;
      const tip = {
        x: (1 - u) * (1 - u) * lineStart.x + 2 * (1 - u) * u * lineCtrl.x + u * u * lineEnd.x,
        y: (1 - u) * (1 - u) * lineStart.y + 2 * (1 - u) * u * lineCtrl.y + u * u * lineEnd.y,
      };
      handL = { x: tip.x + 9, y: tip.y - 8 };
      handR = { x: hipX + 15, y: HIP_Y + 2 };
      look = 1;
    } else if (lowering) {
      const q = ease((t - T3) / (T4 - T3));
      hipX = targetHip;
      hipY = HIP_Y;
      const dist = walkDist;
      const cycle = dist / (2 * stepLen);
      const fl = footPhase(cycle % 1, stepLen);
      const fr = footPhase((cycle + 0.5) % 1, stepLen);
      leftFoot = { x: hipX + fl.dx, y: FLOOR };
      rightFoot = { x: hipX + fr.dx, y: FLOOR };
      const endL = { x: lineEnd.x + 9, y: lineEnd.y - 8 };
      handL = { x: lerp(endL.x, hipX - 15, q), y: lerp(endL.y, HIP_Y + 2, q) };
      handR = { x: hipX + 15, y: HIP_Y + 2 };
      crossP = 1;
      look = 1 - q;
    } else {
      const dist = t > T4 ? walkDist : 0;
      const cycle = dist / (2 * stepLen);
      hipX = t > T4 ? targetHip : START_X;
      hipY = HIP_Y + 0.35 * Math.sin(t * 1.3);
      const fl = footPhase(cycle % 1, stepLen);
      const fr = footPhase((cycle + 0.5) % 1, stepLen);
      leftFoot = { x: hipX + fl.dx, y: FLOOR };
      rightFoot = { x: hipX + fr.dx, y: FLOOR };
      handL = { x: hipX - 15, y: hipY + 2 };
      handR = { x: hipX + 15, y: hipY + 2 };
      crossP = t > T4 ? 1 : 0;
    }

    const neck: Pt = { x: hipX - 1 - look * 1.5, y: hipY - 46 };
    const head: Pt = { x: hipX - 4 - look * 2, y: hipY - 61 + look };
    const shoulderL: Pt = { x: hipX - 17, y: hipY - 46 };
    const shoulderR: Pt = { x: hipX + 17, y: hipY - 48 };
    const hipL: Pt = { x: hipX - 6, y: hipY };
    const hipR: Pt = { x: hipX + 6, y: hipY };

    const kneeL = ik(hipL, leftFoot, 33, 33, 1);
    const kneeR = ik(hipR, rightFoot, 33, 33, 1);
    const elbowL = ik(shoulderL, handL, 24, 26, 1);
    const elbowR = ik(shoulderR, handR, 24, 26, -1);

    const tip: Pt = { x: handL.x - 9, y: handL.y + 8 };
    const mdx = tip.x - handL.x;
    const mdy = tip.y - handL.y;
    const mlen = Math.hypot(mdx, mdy) || 1;
    const mux = mdx / mlen;
    const muy = mdy / mlen;
    const tipBase: Pt = { x: tip.x - mux * 3.5, y: tip.y - muy * 3.5 };
    const grip: Pt = { x: -muy * 4.5, y: mux * 4.5 };

    const handAngle = Math.atan2(handR.y - elbowR.y, handR.x - elbowR.x);
    const palm = { x: Math.cos(handAngle + Math.PI / 2) * 3.5, y: Math.sin(handAngle + Math.PI / 2) * 3.5 };

    return {
      headX: head.x,
      headY: head.y,
      paths: {
        leftLeg: path(hipL, kneeL, leftFoot),
        leftFoot: line(leftFoot, { x: leftFoot.x - 9, y: leftFoot.y }),
        rightLeg: path(hipR, kneeR, rightFoot),
        rightFoot: line(rightFoot, { x: rightFoot.x + 9, y: rightFoot.y }),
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

  const pose = $derived(poseAt(reduced || subjectMotion.paused ? T4 + 0.6 : clock));

  const headPx = $derived({ x: (pose.headX * hostW) / 360, y: (pose.headY * hostW) / 360 });
  const bubbleW = 150;
  const bubbleLeft = $derived(clamp(headPx.x - bubbleW / 2, 2, Math.max(2, hostW - bubbleW - 2)));
  const bubbleTop = $derived(headPx.y - 88);
  const tailX = $derived(clamp(headPx.x - bubbleLeft, 14, bubbleW - 14));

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

    const ro = new ResizeObserver(() => {
      hostW = host.clientWidth || 360;
    });
    ro.observe(host);
    hostW = host.clientWidth || 360;

    return () => {
      media.removeEventListener('change', sync);
      observer.disconnect();
      ro.disconnect();
    };
  });

  onDestroy(() => clearTimeout(hideTimer));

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

<button
  bind:this={host}
  class="sn-streak-calendar"
  class:still={reduced || subjectMotion.paused}
  type="button"
  onclick={speak}
  title="Нажми — скажу пару слов"
  aria-label={label || `Календарь серии: отмечено ${streak} дней, стикмен перечёркивает сегодняшнюю дату маркером. Нажмите, чтобы он сказал пару слов.`}
>
  <svg viewBox="0 0 360 270" fill="none" aria-hidden="true">
    <!-- календарь -->
    <g class="sheet">
      <rect class="sheet-shadow" x={SHEET_X + 3} y={SHEET_Y + 3} width={SHEET_W} height={SHEET_H} />
      <rect class="sheet-paper" x={SHEET_X} y={SHEET_Y} width={SHEET_W} height={SHEET_H} />
      <text class="month" x="24" y="36">{monthTitle}</text>
      <text class="year" x="24" y="50">{year}</text>
      <text class="next-flag" x="286" y="36">флажок через {toFlag} {plural(toFlag, ['день', 'дня', 'дней'])}</text>
      <path class="divider" d="M24 58H284" />
      {#each weekdays as w, i (w)}
        <text class="weekday" x={45 + i * CELL_W} y="68">{w}</text>
      {/each}

      {#each Array.from({ length: ROWS * 7 }, (_, i) => i) as i (i)}
        <rect class="cell" x={GRID_X + (i % 7) * CELL_W + 0.5} y={GRID_Y + Math.floor(i / 7) * CELL_H + 0.5} width={CELL_W - 1} height={CELL_H - 1} />
      {/each}

      {#each cells as cell (cell.day)}
        <text
          class="day"
          class:dim={cell.future}
          x={cell.x + 3}
          y={cell.y + 8}
        >{cell.day}</text>

        {#if cell.today}
          <rect class="today" x={cell.x + 0.8} y={cell.y + 0.8} width={CELL_W - 1.6} height={CELL_H - 1.6} />
        {:else if cell.inStreak}
          <g transform={`translate(${f(cell.x + 5)} ${f(cell.y + 14)})`}>
            <g class="check" style="animation-delay: {Math.min(1.3, 0.1 + cell.order * 0.05)}s">
              <path d="M0 0l2.4 2.4 5-6.5" />
            </g>
          </g>
        {/if}

        {#if cell.flag}
          <g transform={`translate(${cell.x} ${cell.y})`}>
            <g class="flag" style="animation-delay: {Math.min(1.3, 0.1 + cell.order * 0.05) + 0.08}s">
              <path class="pole" d="M31 2V7" />
              <path class="pennant" d="M31 2L37 4.5 31 7Z" />
            </g>
          </g>
        {:else if cell.ahead}
          <g transform={`translate(${cell.x} ${cell.y})`}>
            <g class="flag ahead">
              <path class="pole" d="M31 2V7" />
              <path class="pennant" d="M31 2L37 4.5 31 7Z" />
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
    <path class="floor" d="M20 246H340" />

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

  {#if bubble}
    <span
      class="bubble"
      role="status"
      style="left:{bubbleLeft}px;top:{bubbleTop}px;--tail:{tailX}px"
    >{bubble}</span>
  {/if}
</button>

<style>
  .sn-streak-calendar {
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
    stroke-width: 1.4;
  }

  .month {
    fill: var(--sn-ink);
    font: 700 14px var(--sn-display);
  }

  .year {
    fill: var(--sn-dim);
    font: 7px var(--sn-mono);
  }

  .next-flag {
    fill: var(--sn-ink);
    font: 7.5px var(--sn-mono);
    text-anchor: end;
  }

  .divider {
    stroke: var(--sn-grid);
    stroke-width: 1;
  }

  .weekday {
    fill: var(--sn-dim);
    font: 6px var(--sn-mono);
    text-anchor: middle;
  }

  .cell {
    fill: none;
    stroke: var(--sn-grid);
    stroke-width: 0.7;
  }

  .day {
    fill: var(--sn-ink);
    font: 6px var(--sn-mono);
  }

  .day.dim {
    fill: var(--sn-grid-strong);
  }

  .today {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 1.3;
  }

  .check path {
    fill: none;
    stroke: var(--sn-ink);
    stroke-width: 1.6;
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
    stroke-width: 1;
    stroke-linecap: round;
  }

  .flag .pennant {
    fill: var(--sn-lime);
    stroke: var(--sn-ink);
    stroke-width: 0.8;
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
    stroke-width: 0.8;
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
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .floor {
    stroke: var(--sn-grid-strong);
    stroke-width: 1.4;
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

  .bubble {
    position: absolute;
    width: 150px;
    max-width: 150px;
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
    left: var(--tail, 75px);
    bottom: -5px;
    width: 8px;
    height: 8px;
    background: var(--sn-white);
    border-bottom: 1px solid var(--sn-ink);
    border-right: 1px solid var(--sn-ink);
    transform: rotate(45deg);
  }
</style>
