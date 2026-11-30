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
  const HIP_Y = 250;
  const START_X = 328;
  const WALK_SPEED = 92;

  /** высоты лестницы: ступени и площадка */
  const LADDER_TOP = 244;
  const LADDER_STEPS = [300, 280, 260, 244];
  const CLIMB_STEPS = [FLOOR, ...LADDER_STEPS];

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
      });
    }
    return list;
  });

  const todayCell = $derived(cells.find((cell) => cell.today) ?? { x: GRID_X, y: GRID_Y + 5 * CELL_H });
  const toFlag = $derived(5 - (streak % 5));

  /** отметить нужно дни серии; если серии нет — хотя бы сегодняшний */
  const marked = $derived(
    (() => {
      const list = cells.filter((cell) => cell.inStreak).map((cell) => ({
        day: cell.day,
        x: cell.x,
        y: cell.y,
        row: Math.floor((cell.y - GRID_Y) / CELL_H),
      }));
      if (list.length === 0) {
        return [{ day: todayDay, x: todayCell.x, y: todayCell.y, row: Math.floor((todayCell.y - GRID_Y) / CELL_H) }];
      }
      return list;
    })(),
  );

  const animated = $derived.by(() => {
    const top = marked.filter((m) => m.row <= 1).slice(-3);
    const lower = marked.filter((m) => m.row > 1).slice(-3);
    const days = new Set([...top, ...lower].map((m) => m.day));
    return marked.filter((m) => days.has(m.day));
  });
  const animatedDays = $derived(new Set(animated.map((m) => m.day)));

  const clamp = (n: number, min: number, max: number) => (n < min ? min : n > max ? max : n);
  const ease = (q: number) => q * q * (3 - 2 * q);
  const lerp = (a: number, b: number, q: number) => a + (b - a) * q;
  const f = (n: number) => Math.round(n * 10) / 10;

  type Pt = { x: number; y: number };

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
    tStart: number,
    dur: number,
    phase0: number,
  ) {
    const face = to >= from ? 1 : -1;
    const wp = clamp((t - tStart) / dur, 0, 1);
    const dist = Math.abs(to - from);
    const steps = Math.max(2, 2 * Math.round(dist / 80));
    const stepLen = dist / steps;
    const moved = dist * wp;
    const hipX = from + face * moved;
    const cycle = phase0 + moved / (2 * stepLen);
    const hipY = HIP_Y + 2 * Math.cos(4 * Math.PI * cycle);
    const fl = footPhase(cycle % 1, stepLen);
    const fr = footPhase((cycle + 0.5) % 1, stepLen);
    const swing = Math.cos(2 * Math.PI * cycle);
    const ramp = Math.min(1, (t - tStart) / 0.2);
    const walkL = hipX - 17 + face * (-7 * swing);
    const walkR = hipX + 17 + face * (10 * swing);
    return {
      face,
      hipX,
      hipY,
      leftFoot: { x: hipX + face * fl.dx, y: FLOOR - fl.lift } as Foot,
      rightFoot: { x: hipX + face * fr.dx, y: FLOOR - fr.lift } as Foot,
      handL: { x: lerp(hipX - 15, walkL, ramp), y: hipY - 6 },
      handR: { x: lerp(hipX + 15, walkR, ramp), y: hipY - 6 },
    };
  }

  type MarkTiming = {
    day: number;
    x: number;
    y: number;
    row: number;
    target: number;
    walkT: number;
    climbT: number;
    start: number;
    approachEnd: number;
    crossEnd: number;
    end: number;
    fromX: number;
  };

  const timeline = $derived.by(() => {
    const list: MarkTiming[] = [];
    let cursor = 0.45;
    let prevX = START_X;
    for (const m of animated) {
      const target = Math.min(START_X, m.x + CELL_W + 30);
      const walkT = Math.abs(target - prevX) / WALK_SPEED;
      const climbT = m.row <= 1 ? 0.9 : 0;
      const start = cursor;
      const approachEnd = start + walkT + climbT;
      const crossEnd = approachEnd + 0.8;
      const end = crossEnd + (m.row <= 1 ? 0.7 : 0.12);
      list.push({ ...m, target, walkT, climbT, start, approachEnd, crossEnd, end, fromX: prevX });
      prevX = target;
      cursor = end;
    }
    const returnStart = cursor;
    const returnT = Math.abs(START_X - prevX) / WALK_SPEED;
    return { list, returnStart, returnT, end: returnStart + returnT };
  });

  const lineStart = (x: number, y: number) => ({ x: x + 19, y: y + 5 });
  const lineCtrl = (x: number, y: number) => ({ x: x + 29.5, y: y + 15.5 });
  const lineEnd = (x: number, y: number) => ({ x: x + 40, y: y + 26 });
  const cross2Start = (x: number, y: number) => ({ x: x + 40, y: y + 5 });
  const cross2Ctrl = (x: number, y: number) => ({ x: x + 29.5, y: y + 15.5 });
  const cross2End = (x: number, y: number) => ({ x: x + 19, y: y + 26 });

  const qPoint = (a: Pt, c: Pt, b: Pt, p: number): Pt => ({
    x: (1 - p) * (1 - p) * a.x + 2 * (1 - p) * p * c.x + p * p * b.x,
    y: (1 - p) * (1 - p) * a.y + 2 * (1 - p) * p * c.y + p * p * b.y,
  });

  type Pose = {
    headX: number;
    headY: number;
    paths: Record<string, string>;
    ladder: { x: number; visible: boolean };
    fills: number[];
    strokes: { s1: number; s2: number }[];
  };

  function idlePose(t: number, atStart: boolean, fills: number[], strokes: { s1: number; s2: number }[]): Pose {
    const hipX = START_X;
    const hipY = HIP_Y + 0.35 * Math.sin(t * 1.3);
    const face = atStart ? -1 : 1;
    const fl = footPhase(0, 40);
    const fr = footPhase(0.5, 40);
    return buildPose(hipX, hipY, { x: hipX - fl.dx, y: FLOOR }, { x: hipX - fr.dx, y: FLOOR }, { x: hipX - 15, y: hipY - 6 }, { x: hipX + 15, y: hipY - 6 }, face, 0, false, fills, strokes);
  }

  function buildPose(
    hipX: number,
    hipY: number,
    leftFoot: Foot,
    rightFoot: Foot,
    handL: Pt,
    handR: Pt,
    face: number,
    look: number,
    ladderVisible: boolean,
    fills: number[],
    strokes: { s1: number; s2: number }[],
  ): Pose {
    const neck: Pt = { x: hipX + face - look * 1.5, y: hipY - 50 };
    const head: Pt = { x: hipX + face * 4 - look * 2, y: hipY - 72 + look };
    const shoulderL: Pt = { x: hipX - 17, y: hipY - 50 };
    const shoulderR: Pt = { x: hipX + 17, y: hipY - 52 };
    const hipL: Pt = { x: hipX - 6, y: hipY };
    const hipR: Pt = { x: hipX + 6, y: hipY };
    const kneeL = ik(hipL, leftFoot, 39, 39, -face);
    const kneeR = ik(hipR, rightFoot, 39, 39, -face);
    const elbowL = ik(shoulderL, handL, 30, 30, -1);
    const elbowR = ik(shoulderR, handR, 30, 30, 1);
    const tip: Pt = { x: handL.x - 9, y: handL.y + 8 };
    const mdx = tip.x - handL.x;
    const mdy = tip.y - handL.y;
    const mlen = Math.hypot(mdx, mdy) || 1;
    const mux = mdx / mlen;
    const muy = mdy / mlen;
    const tipBase: Pt = { x: tip.x - mux * 4.5, y: tip.y - muy * 4.5 };
    const grip: Pt = { x: -muy * 5, y: mux * 5 };
    const handAngle = Math.atan2(handR.y - elbowR.y, handR.x - elbowR.x);
    const palm = { x: Math.cos(handAngle + Math.PI / 2) * 4, y: Math.sin(handAngle + Math.PI / 2) * 4 };
    return {
      headX: head.x,
      headY: head.y,
      ladder: { x: hipX, visible: ladderVisible },
      fills,
      strokes,
      paths: {
        leftLeg: path(hipL, kneeL, leftFoot),
        leftFoot: line(leftFoot, { x: leftFoot.x + face * 10, y: leftFoot.y }),
        rightLeg: path(hipR, kneeR, rightFoot),
        rightFoot: line(rightFoot, { x: rightFoot.x + face * 10, y: rightFoot.y }),
        pelvis: line(hipL, hipR),
        spine: line(neck, { x: hipX, y: hipY }),
        shoulders: line(shoulderL, shoulderR),
        leftArm: path(shoulderL, elbowL, handL),
        leftHand: line({ x: handL.x - grip.x, y: handL.y - grip.y }, { x: handL.x + grip.x, y: handL.y + grip.y }),
        rightArm: path(shoulderR, elbowR, handR),
        rightHand: line({ x: handR.x - palm.x, y: handR.y - palm.y }, { x: handR.x + palm.x, y: handR.y + palm.y }),
        markerBody: line(handL, tipBase),
        markerTip: line(tipBase, tip),
      },
    };
  }

  function poseAt(t: number): Pose {
    const T = timeline;
    const fills = marked.map((m) => (animatedDays.has(m.day) ? 0 : 1));
    const strokes = marked.map((m) => (animatedDays.has(m.day) ? { s1: 100, s2: 100 } : { s1: 0, s2: 0 }));

    if (t < 0.45) return idlePose(t, true, fills, strokes);

    for (let i = 0; i < T.list.length; i += 1) {
      const m = T.list[i];
      const index = marked.findIndex((x) => x.day === m.day);
      if (t < m.start) break;
      if (t >= m.end) {
        fills[index] = 1;
        strokes[index] = { s1: 0, s2: 0 };
        continue;
      }

      const onLadder = m.row <= 1;
      const platform = onLadder ? LADDER_TOP : FLOOR;
      const hipY = onLadder ? platform - 78 : HIP_Y;
      const face = -1;

      if (t < m.start + m.walkT) {
        const ws = walkState(t, m.fromX, m.target, m.start, m.walkT, 0);
        return buildPose(ws.hipX, ws.hipY, ws.leftFoot, ws.rightFoot, ws.handL, ws.handR, ws.face, 0, false, fills, strokes);
      }

      if (t < m.approachEnd) {
        const q = m.climbT > 0 ? clamp((t - m.start - m.walkT) / m.climbT, 0, 1) : 1;
        const stepY = CLIMB_STEPS[clamp(Math.round(q * (CLIMB_STEPS.length - 1)), 0, CLIMB_STEPS.length - 1)];
        const hip = stepY - 78 + 1.5 * Math.sin(Math.PI * q);
        const leftFoot = { x: m.target - 8, y: stepY };
        const rightFoot = { x: m.target + 8, y: stepY };
        const handL = { x: m.target - 14, y: hip - 50 + 6 + 5 * Math.sin(2 * Math.PI * q) };
        const handR = { x: m.target + 14, y: hip - 50 + 6 - 5 * Math.sin(2 * Math.PI * q) };
        return buildPose(m.target, hip, leftFoot, rightFoot, handL, handR, face, 0, onLadder, fills, strokes);
      }

      if (t < m.crossEnd) {
        const p1 = clamp((t - m.approachEnd) / 0.35, 0, 1);
        const p2 = clamp((t - m.approachEnd - 0.4) / 0.35, 0, 1);
        fills[index] = 1;
        strokes[index] = { s1: 100 * (1 - p1), s2: 100 * (1 - p2) };
        const a = lineStart(m.x, m.y);
        const c = lineCtrl(m.x, m.y);
        const b = lineEnd(m.x, m.y);
        const a2 = cross2Start(m.x, m.y);
        const c2 = cross2Ctrl(m.x, m.y);
        const b2 = cross2End(m.x, m.y);
        let hand: Pt;
        if (p1 < 1) {
          const tip = qPoint(a, c, b, ease(p1));
          hand = { x: tip.x + 9, y: tip.y - 8 };
        } else if (p2 < 1) {
          const lift = Math.sin(Math.PI * clamp((t - m.approachEnd - 0.35) / 0.1, 0, 1));
          const tip = qPoint(a2, c2, b2, ease(p2));
          hand = { x: tip.x + 9, y: tip.y - 8 - lift * 3 };
        } else {
          hand = { x: b2.x + 9, y: b2.y - 8 };
        }
        const leftFoot = onLadder ? { x: m.target - 8, y: LADDER_TOP } : { x: m.target - 22, y: FLOOR };
        const rightFoot = onLadder ? { x: m.target + 8, y: LADDER_TOP } : { x: m.target + 22, y: FLOOR };
        const handR = onLadder ? { x: m.target + 14, y: hipY - 50 + 6 } : { x: m.target + 15, y: hipY - 6 };
        return buildPose(m.target, hipY, leftFoot, rightFoot, hand, handR, face, 1, onLadder, fills, strokes);
      }

      const q = clamp((t - m.crossEnd) / Math.max(0.001, m.end - m.crossEnd), 0, 1);
      if (onLadder) {
        const stepY = CLIMB_STEPS[clamp(CLIMB_STEPS.length - 1 - Math.round(q * (CLIMB_STEPS.length - 1)), 0, CLIMB_STEPS.length - 1)];
        const hip = stepY - 78 + 1.5 * Math.sin(Math.PI * q);
        const leftFoot = { x: m.target - 8, y: stepY };
        const rightFoot = { x: m.target + 8, y: stepY };
        const handL = { x: m.target - 14, y: hip - 50 + 6 - 5 * Math.sin(2 * Math.PI * q) };
        const handR = { x: m.target + 14, y: hip - 50 + 6 + 5 * Math.sin(2 * Math.PI * q) };
        return buildPose(m.target, hip, leftFoot, rightFoot, handL, handR, face, 0, true, fills, strokes);
      }
      const leftFoot = { x: m.target - 22, y: FLOOR };
      const rightFoot = { x: m.target + 22, y: FLOOR };
      const handL = { x: m.target - 15, y: HIP_Y - 6 };
      const handR = { x: m.target + 15, y: HIP_Y - 6 };
      return buildPose(m.target, HIP_Y, leftFoot, rightFoot, handL, handR, face, 0, false, fills, strokes);
    }

    const last = T.list[T.list.length - 1];
    if (last && t < T.returnStart + T.returnT) {
      const ws = walkState(t, last.target, START_X, T.returnStart, T.returnT, 0.5);
      return buildPose(ws.hipX, ws.hipY, ws.leftFoot, ws.rightFoot, ws.handL, ws.handR, ws.face, 0, false, fills, strokes);
    }

    return idlePose(t, false, fills, strokes);
  }

  const pose = $derived(poseAt(reduced || subjectMotion.paused ? timeline.end + 0.6 : clock));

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
    aria-label={label || `Календарь серии: отмечено ${streak} дней, стикмен перечёркивает даты крестиками.`}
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
        <text class="day" class:dim={cell.future} x={cell.x + 4} y={cell.y + 13}>{cell.day}</text>
        {#if cell.today}
          <rect class="today" x={cell.x + 0.8} y={cell.y + 0.8} width={CELL_W - 1.6} height={CELL_H - 1.6} />
        {/if}
      {/each}

      {#each marked as mark, i (mark.day)}
        <rect
          class="mark-fill"
          x={mark.x + 1.5}
          y={mark.y + 1.5}
          width={CELL_W - 3}
          height={CELL_H - 3}
          opacity={pose.fills[i] * 0.22}
        />
        <path
          class="mark-stroke"
          d={`M${mark.x + 19} ${mark.y + 5}Q${mark.x + 29.5} ${mark.y + 15.5} ${mark.x + 40} ${mark.y + 26}`}
          pathLength="100"
          stroke-dasharray="100"
          stroke-dashoffset={pose.strokes[i].s1}
        />
        <path
          class="mark-stroke"
          d={`M${mark.x + 40} ${mark.y + 5}Q${mark.x + 29.5} ${mark.y + 15.5} ${mark.x + 19} ${mark.y + 26}`}
          pathLength="100"
          stroke-dasharray="100"
          stroke-dashoffset={pose.strokes[i].s2}
        />
      {/each}

      {#each cells as cell (cell.day)}
        {#if cell.flag}
          <g transform={`translate(${cell.x} ${cell.y})`}>
            <g class="flag" style="animation-delay: {Math.min(1.3, 0.1 + (cell.day % 5) * 0.05)}s">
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

    <!-- лестница -->
    {#if pose.ladder.visible}
      <g class="ladder" transform={`translate(${f(pose.ladder.x)} 0)`}>
        <path class="ladder-rail" d="M-14 324V244M14 324V244" />
        <path class="ladder-step" d="M-14 300H14M-14 280H14M-14 260H14" />
        <path class="ladder-top" d="M-17 244H17" />
        <path class="ladder-back" d="M-14 324L-5 250M14 324L5 250" />
      </g>
    {/if}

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
      <circle class="head" cx={pose.headX} cy={pose.headY} r="12" />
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

  .mark-fill {
    fill: var(--sn-lime);
  }

  .mark-stroke {
    stroke: var(--sn-ink);
    stroke-width: 2.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .flag {
    transform-box: fill-box;
    transform-origin: center;
    animation: flag-in 0.3s both;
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

  .still .flag {
    animation: none !important;
  }

  .ladder-rail,
  .ladder-step,
  .ladder-top,
  .ladder-back {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .ladder-rail {
    stroke-width: 3;
  }

  .ladder-step {
    stroke-width: 2.6;
  }

  .ladder-top {
    stroke-width: 3.6;
  }

  .ladder-back {
    stroke: var(--sn-grid-strong);
    stroke-width: 2.4;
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
