import {
  P,
  burst,
  clamp01,
  confetti,
  ease,
  figure,
  ground,
  keys,
  lerp,
  look,
  osc,
  roundRect,
  sparkle,
  star,
  text,
  withPose,
  type Look,
} from './engine';
import type { Cast, Scene } from './scenes';

/**
 * Сцены, написанные специально для «Соткино». Движок и пропорции — из Duels
 * (`apps/web/src/lib/stickman`), поэтому стикмены выглядят как родные.
 *
 * Каждая сцена рисуется в координатах 300×190 и крутится по циклу.
 */

type Draw = (ctx: CanvasRenderingContext2D, W: number, H: number, t: number, cast: Cast) => void;

const panel = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = 'rgba(255,255,255,0.05)',
  stroke = 'rgba(255,255,255,0.18)',
  r = 10,
): void => {
  ctx.save();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, r);
  ctx.stroke();
  ctx.restore();
};

const bulb = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  k: number,
  color = '#ffd24a',
): void => {
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, k);
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 8 + k * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0d0b14';
  ctx.font = '900 12px Unbounded, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', x, y + 1);
  ctx.restore();
  if (k > 0.5) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.save();
      ctx.globalAlpha = (k - 0.5) * 2;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14);
      ctx.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20);
      ctx.stroke();
      ctx.restore();
    }
  }
};

// ─── Математика ──────────────────────────────────────────────────────────────

/** Пишет решение на доске, в конце — озарение. */
export const mathDesk: Scene = {
  dur: 5,
  draw(ctx, W, H, t, { me }) {
    const g = H * 0.9;
    const T = t % 5;
    ground(ctx, W, g, 'rgba(255,255,255,0.1)');

    // Доска.
    panel(ctx, 22, 18, 196, 92, 'rgba(12,12,22,0.55)', 'rgba(200,245,60,0.2)', 12);
    ctx.save();
    ctx.strokeStyle = 'rgba(200,245,60,0.12)';
    ctx.lineWidth = 1;
    for (let x = 34; x < 212; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 22);
      ctx.lineTo(x, 106);
      ctx.stroke();
    }
    for (let y = 30; y < 108; y += 14) {
      ctx.beginPath();
      ctx.moveTo(26, y);
      ctx.lineTo(214, y);
      ctx.stroke();
    }
    ctx.restore();

    const formula = 'x² − 5x + 6 = 0';
    const shown = Math.ceil(clamp01((T - 0.2) / 1.6) * formula.length);
    text(ctx, formula.slice(0, shown), 120, 42, 13, '#f5f3fa', { alpha: 0.92 });
    const root1 = clamp01((T - 2) / 0.5);
    const root2 = clamp01((T - 2.5) / 0.5);
    text(ctx, 'x₁ = 2', 83, 72, 15, '#c8f53c', { alpha: root1 });
    text(ctx, 'x₂ = 3', 153, 72, 15, '#4fd8ff', { alpha: root2 });
    text(ctx, 'D = 25 − 24 = 1', 120, 94, 8, '#9b93b2', { alpha: clamp01((T - 1.4) / 0.5) });

    // Стол.
    const writing = clamp01((T - 0.4) / 0.6);
    const p = withPose(P.stand, {
      lean: 6,
      head: 8,
      ra: [22 + osc(T, 0.6, 9) * writing, 26],
      la: [38, 42],
      rl: [6, 0],
      ll: [-6, 0],
    });
    const k = figure(ctx, p, 106, g, { t, s: 1.18, look: me });
    panel(ctx, 34, 126, 162, 9, 'rgba(245,243,250,0.16)', 'rgba(255,255,255,0.22)', 5);
    ctx.fillStyle = 'rgba(245,243,250,0.12)';
    ctx.fillRect(48, 135, 5, g - 135);
    ctx.fillRect(178, 135, 5, g - 135);
    // Лист и карандаш.
    ctx.save();
    ctx.translate(137, 122);
    ctx.rotate(-0.06);
    ctx.fillStyle = 'rgba(245,243,250,0.92)';
    roundRect(ctx, -22, -9, 44, 20, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(13,11,20,0.22)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-16, -3 + i * 5);
      ctx.lineTo(12 - i * 4, -3 + i * 5);
      ctx.stroke();
    }
    ctx.restore();
    const [hx, hy] = k.ra[1];
    ctx.save();
    ctx.strokeStyle = '#ffd24a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 13, hy + 7);
    ctx.stroke();
    ctx.restore();

    sparkle(ctx, 221, 58, 5, clamp01((T - 2.7) / 0.4));
    bulb(ctx, 225, 48, clamp01((T - 2.8) / 0.5));
    if (T > 3) {
      for (let i = 0; i < 3; i++) {
        sparkle(ctx, 216 + Math.cos(i * 2) * 15, 60 + Math.sin(i * 2.3) * 14, 3, 0.7);
      }
    }
  },
};

// ─── Физика ──────────────────────────────────────────────────────────────────

/** Яблоко Ньютона: падает на голову, а потом появляется формула. */
export const physicsApple: Scene = {
  dur: 5,
  draw(ctx, W, H, t, { me }) {
    const g = H * 0.9;
    const T = t % 5;
    ground(ctx, W, g, 'rgba(255,255,255,0.1)');

    // Дерево.
    ctx.save();
    ctx.strokeStyle = '#8b6bff';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(58, g);
    ctx.lineTo(62, 92);
    ctx.moveTo(61, 116);
    ctx.lineTo(39, 96);
    ctx.moveTo(61, 106);
    ctx.lineTo(83, 88);
    ctx.stroke();
    const leaves: [number, number, number][] = [
      [62, 58, 30],
      [35, 74, 20],
      [90, 72, 22],
      [64, 34, 20],
    ];
    ctx.fillStyle = 'rgba(139,107,255,0.22)';
    for (const [x, y, r] of leaves) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(185,166,255,0.5)';
    ctx.lineWidth = 1.4;
    for (const [x, y, r] of leaves) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Яблоко летит вниз и бьёт по голове.
    const fall = clamp01((T - 0.7) / 0.55);
    const appleY = lerp(40, 72, ease(fall));
    const appleX = 170;
    const hit = fall >= 1 && T < 2.1;
    if (T < 2.1) {
      ctx.save();
      ctx.fillStyle = '#ff5c7a';
      ctx.shadowColor = '#ff5c7a';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(appleX + (hit ? osc(T, 0.07, 2) : 0), appleY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(appleX, appleY - 6);
      ctx.quadraticCurveTo(appleX + 5, appleY - 12, appleX + 9, appleY - 9);
      ctx.stroke();
      ctx.restore();
    }
    if (hit) {
      burst(ctx, appleX - 4, 66, 16, '#ffd23f', 1 - (T - 1.25) / 0.85);
      for (let i = 0; i < 4; i++) {
        star(ctx, appleX - 18 + i * 12, 55 - (i % 2) * 7, 4, '#ffd23f', T * 4);
      }
    }

    // Стикмен.
    const p = keys(
      [
        [0, P.stand],
        [0.65, P.stand],
        [1.0, withPose(P.stand, { lean: -12, head: -14, ra: [35, 90], la: [-30, 60] })],
        [1.35, withPose(P.stand, { lean: 8, head: 12, ra: [28, 95], la: [24, 80] })],
        [1.7, withPose(P.stand, { lean: -4, head: -6, ra: [50, 80], la: [20, 60] })],
        [2.0, P.stand],
        [2.5, P.point],
        [3.4, P.point],
        [3.9, P.armsUp],
        [5, P.armsUp],
      ],
      T,
    );
    figure(ctx, p, 170, g, { t, s: 1.18, look: me, mood: hit ? 'wow' : 'smile' });

    // Формулы проявляются после удара.
    text(ctx, 'F = m · a', 236, 54, 13, '#4fd8ff', { alpha: clamp01((T - 2.3) / 0.6) });
    text(ctx, 'g = 9,8 м/с²', 236, 76, 9, '#9b93b2', { alpha: clamp01((T - 2.8) / 0.6) });
    bulb(ctx, 236, 100, clamp01((T - 3.1) / 0.5));
    if (T > 3.6) {
      for (let i = 0; i < 4; i++) {
        sparkle(ctx, 216 + Math.cos(i * 1.7) * 20, 98 + Math.sin(i * 2.1) * 16, 3.5, 0.7);
      }
    }
  },
};

// ─── Информатика ─────────────────────────────────────────────────────────────

/** Печатает код за ноутбуком, вокруг летают символы. */
export const csCode: Scene = {
  dur: 4.5,
  draw(ctx, W, H, t, { me }) {
    const g = H * 0.9;
    const T = t % 4.5;
    ground(ctx, W, g, 'rgba(255,255,255,0.1)');

    // Окно редактора на заднем плане.
    panel(ctx, 34, 20, 168, 74, 'rgba(12,12,22,0.6)', 'rgba(79,216,255,0.22)', 10);
    ctx.save();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#ff5c7a', '#ffd24a', '#4ade80'][i]!;
      ctx.beginPath();
      ctx.arc(46 + i * 10, 32, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    const lines = ['def solve(n):', '    return n * 2', 'print(solve(50))'];
    ctx.font = '500 8px "Golos Text", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => {
      const show = clamp01((T - 0.3 - i * 0.35) / 0.35);
      ctx.globalAlpha = show;
      ctx.fillStyle = ['#c8f53c', '#f5f3fa', '#4fd8ff'][i]!;
      ctx.fillText(line, 42, 48 + i * 13);
    });
    // Курсор.
    if (Math.floor(T / 0.5) % 2 === 0) {
      const last = lines[2]!;
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#4fd8ff';
      ctx.fillRect(42 + ctx.measureText(last).width + 2, 42 + 2 * 13, 1.5, 8);
    }
    ctx.restore();

    // Стикмен за столом.
    const typing = clamp01((T - 0.6) / 0.4);
    const p = withPose(P.stand, {
      lean: 10,
      head: 10,
      ra: [34 + osc(T, 0.32, 5) * typing, 52],
      la: [30 + osc(T + 0.16, 0.32, 5) * typing, 58],
      rl: [8, 0],
      ll: [-8, 0],
    });
    figure(ctx, p, 120, g, { t, s: 1.15, look: me });

    // Стол и ноутбук.
    panel(ctx, 42, 132, 182, 8, 'rgba(245,243,250,0.16)', 'rgba(255,255,255,0.22)', 4);
    ctx.fillStyle = 'rgba(245,243,250,0.12)';
    ctx.fillRect(58, 140, 5, g - 140);
    ctx.fillRect(202, 140, 5, g - 140);
    ctx.save();
    ctx.translate(134, 119);
    ctx.fillStyle = '#2a2838';
    roundRect(ctx, -29, -6, 58, 10, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    roundRect(ctx, -29, -6, 58, 10, 3);
    ctx.stroke();
    ctx.fillStyle = 'rgba(79,216,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(-24, -6);
    ctx.lineTo(22, -6);
    ctx.lineTo(31, -34);
    ctx.lineTo(-15, -34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(79,216,255,0.55)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(200,245,60,0.7)';
    ctx.fillRect(-9, -27, 14, 2);
    ctx.fillRect(-6, -22, 20, 2);
    ctx.fillStyle = 'rgba(245,243,250,0.5)';
    ctx.fillRect(-9, -17, 10, 2);
    ctx.restore();

    // Летающие символы.
    const symbols: [string, string, number, number][] = [
      ['{ }', '#ff5c7a', 228, 62],
      ['</>', '#4fd8ff', 226, 96],
      ['if', '#c8f53c', 218, 130],
    ];
    symbols.forEach(([s, color, x, y], i) => {
      const appear = clamp01((T - 1 - i * 0.25) / 0.5);
      text(ctx, s, x + osc(T + i, 2.2, 3), y + osc(T + i * 1.3, 1.7, 5), 10, color, {
        alpha: appear,
      });
    });
    sparkle(ctx, 236, 40, 4, clamp01((T - 1.9) / 0.3));
    bulb(ctx, 242, 32, clamp01((T - 2.1) / 0.5), '#4fd8ff');
  },
};

// ─── Цель 100 ────────────────────────────────────────────────────────────────

/** Поднимается по ступенькам к сотке. */
export const goal100: Scene = {
  dur: 4.8,
  draw(ctx, W, H, t, { me }) {
    const g = H * 0.94;
    const T = t % 4.8;
    const steps = 5;
    const stepW = 40;
    const stepH = 12;
    const x0 = 26;
    const base = g;
    ctx.save();
    for (let i = 0; i < steps; i++) {
      ctx.fillStyle = i === steps - 1 ? 'rgba(200,245,60,0.16)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(x0 + i * stepW, base - (i + 1) * stepH, stepW, (i + 1) * stepH);
      ctx.strokeStyle = i === steps - 1 ? 'rgba(200,245,60,0.4)' : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x0 + i * stepW + 0.5, base - (i + 1) * stepH + 0.5, stepW - 1, (i + 1) * stepH);
    }
    ctx.restore();

    const p = ease(clamp01(T / 2.9));
    const q = p * (steps - 1);
    const fx = x0 + 20 + q * stepW;
    const fg = base - (1 + q) * stepH - Math.sin((q % 1) * Math.PI) * 3;
    const pose =
      T < 2.9
        ? keys(
            [
              [0, P.climb1],
              [0.32, P.climb2],
              [0.64, P.climb1],
            ],
            T % 0.64,
          )
        : keys(
            [
              [2.9, P.stand],
              [3.2, P.armsUp],
              [4.2, P.armsUp],
              [4.8, P.stand],
            ],
            T,
          );
    figure(ctx, pose, fx, fg, { t, s: 1.05, look: me });

    // Флаг и сотка на верхней ступеньке.
    const flagX = x0 + steps * stepW - 12;
    const flagY = base - steps * stepH;
    ctx.save();
    ctx.strokeStyle = '#f5f3fa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(flagX, flagY);
    ctx.lineTo(flagX, flagY - 34);
    ctx.stroke();
    ctx.fillStyle = '#c8f53c';
    ctx.beginPath();
    ctx.moveTo(flagX, flagY - 34);
    ctx.lineTo(flagX + 26, flagY - 28);
    ctx.lineTo(flagX, flagY - 21);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    text(ctx, '100', flagX + 13, flagY - 28, 8, '#0d0b14');

    const done = clamp01((T - 3) / 0.4);
    text(ctx, 'СОТКА!', W - 52, 34, 18, '#c8f53c', { alpha: done, stroke: 4 });
    if (T > 3) confetti(ctx, W, H, T, 24);
    if (T > 3 && T < 3.6) {
      for (let i = 0; i < 5; i++) {
        sparkle(ctx, fx + Math.cos(i * 1.4) * 32, fg - 60 + Math.sin(i * 1.9) * 26, 4, 1);
      }
    }
  },
};

/** Каталог сцен сайта: базовые из Duels + собственные. */
export const EDU_SCENES = {
  mathDesk,
  physicsApple,
  csCode,
  goal100,
} satisfies Record<string, Scene>;

/** Палитра персонажей сайта. */
export const CHARACTERS = {
  hero: look({ color: '#c8f53c', accent: '#ff5c7a' }),
  math: look({ color: '#c8f53c', accent: '#8b6bff', hat: 'cap' }),
  physics: look({ color: '#4fd8ff', accent: '#ffd23f', hat: 'grad' }),
  cs: look({ color: '#ff5c7a', accent: '#4fd8ff', outfit: 'scarf' }),
  coach: look({ color: '#ffd24a', accent: '#8b6bff', hat: 'cap', face: 'fierce' }),
  rival: look({ color: '#ff5c7a', accent: '#8b6bff', face: 'fierce' }),
} satisfies Record<string, Look>;

/** Собрать каст для сцены: обычно нужен только «я». */
export const cast = (patch: Partial<Cast> = {}): Cast => ({
  me: CHARACTERS.hero,
  rival: CHARACTERS.rival,
  ...patch,
});
