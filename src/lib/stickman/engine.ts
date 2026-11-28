import { DEFAULT_STICKMAN_COLORS, STICKMAN_BASE, type StickmanLook } from './types';

/**
 * Стикмен — персонаж игрока, нарисованный кодом на canvas по скелету: суставы, позы и вещи.
 * Перенесено из галереи анимаций, за которую голосовали (olegred0709-ai/matbattle-animations),
 * — позы, пропорции и вещи те же, что там одобрены.
 *
 * Углы поз — в градусах: 0 — вниз, 90 — вперёд, 180 — вверх, отрицательные — назад.
 * Рука: [плечо, сгиб локтя вперёд]; нога: [бедро, сгиб колена назад].
 */

export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];
export type Limb = [number, number];

export interface Pose {
  lean: number;
  head: number;
  ra: Limb;
  la: Limb;
  rl: Limb;
  ll: Limb;
  dy: number;
  spin: number;
}

/** Образ для рисования: как в контракте, но цвет любой — сценам нужны и не-игровые (тренер, вспышка). */
export type Look = Omit<StickmanLook, 'color' | 'accent'> & { color: string; accent: string };

/** Образ по умолчанию: цвета и базовые значения слотов, поверх — то, что передали. */
export const look = (patch: Partial<Look> = {}): Look => ({
  ...DEFAULT_STICKMAN_COLORS,
  ...STICKMAN_BASE,
  ...patch,
});

/** Соперник, когда его образ неизвестен (галерея, тренировка): розовый, с повязкой. */
export const RIVAL: Look = look({
  color: '#ff5c7a',
  accent: '#8b6bff',
  hat: 'band',
  face: 'fierce',
});

const pose = (p: Omit<Pose, 'spin'> & { spin?: number }): Pose => ({ spin: 0, ...p });

export const BONES = { torso: 30, neck: 4, head: 9, upper: 17, fore: 16, thigh: 19, shin: 18 };

export const P = {
  stand: pose({ lean: 0, head: 0, ra: [12, 12], la: [-12, 12], rl: [5, 0], ll: [-5, 0], dy: 0 }),
  wave1: pose({ lean: -3, head: -6, ra: [150, 35], la: [-12, 12], rl: [5, 0], ll: [-5, 0], dy: 0 }),
  wave2: pose({
    lean: -3,
    head: -6,
    ra: [150, -25],
    la: [-12, 12],
    rl: [5, 0],
    ll: [-5, 0],
    dy: 0,
  }),
  guard: pose({
    lean: 8,
    head: 0,
    ra: [35, 118],
    la: [22, 128],
    rl: [20, 12],
    ll: [-16, 8],
    dy: -2,
  }),
  guard2: pose({
    lean: 10,
    head: 2,
    ra: [38, 115],
    la: [25, 125],
    rl: [24, 20],
    ll: [-12, 14],
    dy: -4,
  }),
  punch: pose({
    lean: 18,
    head: 4,
    ra: [92, 0],
    la: [22, 128],
    rl: [24, 12],
    ll: [-24, 4],
    dy: -2,
  }),
  upper: pose({
    lean: 10,
    head: -10,
    ra: [150, 25],
    la: [30, 120],
    rl: [10, 4],
    ll: [-20, 4],
    dy: 4,
  }),
  hit: pose({
    lean: -24,
    head: -18,
    ra: [-25, 55],
    la: [-45, 40],
    rl: [14, 24],
    ll: [-18, 8],
    dy: -3,
  }),
  dodge: pose({
    lean: -30,
    head: -10,
    ra: [20, 120],
    la: [0, 120],
    rl: [30, 40],
    ll: [-10, 30],
    dy: -8,
  }),
  stumble: pose({
    lean: 38,
    head: 20,
    ra: [110, -10],
    la: [60, 20],
    rl: [40, 30],
    ll: [-50, 20],
    dy: -4,
  }),
  cross: pose({
    lean: 20,
    head: 4,
    ra: [30, 120],
    la: [92, 0],
    rl: [26, 12],
    ll: [-26, 4],
    dy: -2,
  }),
  duck: pose({
    lean: 32,
    head: 10,
    ra: [40, 125],
    la: [30, 130],
    rl: [52, 90],
    ll: [8, 80],
    dy: -14,
  }),
  tuck: pose({
    lean: 20,
    head: 20,
    ra: [70, 100],
    la: [60, 110],
    rl: [100, 150],
    ll: [90, 150],
    dy: 0,
  }),
  point: pose({ lean: -4, head: -4, ra: [118, 10], la: [-12, 12], rl: [8, 0], ll: [-8, 0], dy: 0 }),
  clip: pose({ lean: 0, head: 4, ra: [62, 62], la: [-12, 12], rl: [8, 0], ll: [-8, 0], dy: 0 }),
  squat: pose({
    lean: 26,
    head: -6,
    ra: [88, 6],
    la: [84, 8],
    rl: [74, 118],
    ll: [58, 112],
    dy: -16,
  }),
  tired: pose({
    lean: 14,
    head: 20,
    ra: [20, 30],
    la: [12, 34],
    rl: [84, 86],
    ll: [70, 94],
    dy: -17,
  }),
  whistle: pose({ lean: 0, head: 0, ra: [40, 140], la: [-12, 12], rl: [8, 0], ll: [-8, 0], dy: 0 }),
  jab: pose({ lean: 18, head: 4, ra: [104, 0], la: [22, 128], rl: [24, 12], ll: [-24, 4], dy: -2 }),
  openBox: pose({
    lean: 34,
    head: 16,
    ra: [66, 16],
    la: [58, 20],
    rl: [62, 112],
    ll: [32, 102],
    dy: -15,
  }),
  liftLid: pose({
    lean: 8,
    head: -12,
    ra: [128, 18],
    la: [118, 22],
    rl: [20, 30],
    ll: [-6, 24],
    dy: -4,
  }),
  clapA: pose({ lean: 0, head: -4, ra: [72, 70], la: [60, 86], rl: [6, 0], ll: [-6, 0], dy: 0 }),
  clapB: pose({ lean: 0, head: -4, ra: [62, 96], la: [54, 104], rl: [6, 0], ll: [-6, 0], dy: 0 }),
  kick: pose({ lean: -14, head: 0, ra: [40, 110], la: [-30, 60], rl: [98, 4], ll: [-8, 8], dy: 0 }),
  jump: pose({
    lean: 0,
    head: -10,
    ra: [142, 10],
    la: [-142, 10],
    rl: [45, 80],
    ll: [25, 85],
    dy: 26,
  }),
  armsUp: pose({
    lean: 0,
    head: -8,
    ra: [140, 12],
    la: [-140, 12],
    rl: [8, 0],
    ll: [-8, 0],
    dy: 0,
  }),
  shrug: pose({ lean: 0, head: 14, ra: [25, 70], la: [-25, -70], rl: [5, 0], ll: [-5, 0], dy: 2 }),
  sad: pose({
    lean: 28,
    head: 28,
    ra: [42, 25],
    la: [22, 25],
    rl: [82, 110],
    ll: [72, 118],
    dy: -30,
  }),
  crouch: pose({
    lean: 22,
    head: 6,
    ra: [42, 35],
    la: [14, 35],
    rl: [62, 112],
    ll: [32, 102],
    dy: -15,
  }),
  stretchA: pose({
    lean: -16,
    head: -10,
    ra: [150, 0],
    la: [-25, 10],
    rl: [10, 0],
    ll: [-10, 0],
    dy: 0,
  }),
  juggle: pose({ lean: 0, head: -14, ra: [55, 80], la: [40, 60], rl: [6, 0], ll: [-6, 0], dy: 0 }),
  push: pose({
    lean: 34,
    head: 10,
    ra: [96, 10],
    la: [90, 16],
    rl: [18, 24],
    ll: [-34, 10],
    dy: -2,
  }),
  push2: pose({
    lean: 36,
    head: 10,
    ra: [96, 12],
    la: [90, 18],
    rl: [-26, 14],
    ll: [22, 26],
    dy: -3,
  }),
  hang: pose({ lean: 0, head: -6, ra: [176, 0], la: [-176, 0], rl: [6, 18], ll: [-4, 24], dy: 0 }),
  thumbs: pose({ lean: 2, head: -4, ra: [75, 100], la: [-12, 12], rl: [6, 0], ll: [-6, 0], dy: 0 }),
  climb1: pose({
    lean: 14,
    head: 0,
    ra: [-35, 70],
    la: [45, 80],
    rl: [70, 95],
    ll: [-15, 20],
    dy: 2,
  }),
  climb2: pose({
    lean: 14,
    head: 0,
    ra: [45, 80],
    la: [-35, 70],
    rl: [-15, 20],
    ll: [70, 95],
    dy: 2,
  }),
  lie: pose({
    lean: 0,
    head: 0,
    ra: [20, 10],
    la: [-20, 10],
    rl: [8, 0],
    ll: [-8, 0],
    dy: 1,
    spin: -90,
  }),
} satisfies Record<string, Pose>;

// ─── Время и позы ────────────────────────────────────────────────────────────

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const ease = (k: number): number => k * k * (3 - 2 * k);
export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const osc = (t: number, period: number, amp = 1): number =>
  Math.sin((t / period) * Math.PI * 2) * amp;
/** Детерминированный «случай»: одинаковые кадры при каждом проигрывании. */
export const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const rad = (d: number): number => (d * Math.PI) / 180;

const mixLimb = (a: Limb, b: Limb, k: number): Limb => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function mix(a: Pose, b: Pose, k: number): Pose {
  return {
    lean: lerp(a.lean, b.lean, k),
    head: lerp(a.head, b.head, k),
    ra: mixLimb(a.ra, b.ra, k),
    la: mixLimb(a.la, b.la, k),
    rl: mixLimb(a.rl, b.rl, k),
    ll: mixLimb(a.ll, b.ll, k),
    dy: lerp(a.dy, b.dy, k),
    spin: lerp(a.spin, b.spin, k),
  };
}

export type Frames = [number, Pose][];

/** Позы по ключевым кадрам: [[секунда, поза], …], время уже в пределах цикла. */
export function keys(frames: Frames, t: number): Pose {
  const first = frames[0]!;
  if (t <= first[0]) return first[1];
  for (let i = 1; i < frames.length; i++) {
    const [t1, p1] = frames[i]!;
    const [t0, p0] = frames[i - 1]!;
    if (t <= t1) return mix(p0, p1, ease((t - t0) / (t1 - t0 || 1)));
  }
  return frames[frames.length - 1]![1];
}

export const withPose = (p: Pose, patch: Partial<Pose>): Pose => ({ ...p, ...patch });

// Бег: контакт → присед → проход → толчок, затем то же с другой ноги.
const RUN: Pose[] = [
  pose({ lean: 18, head: 4, ra: [-58, 92], la: [62, 102], rl: [48, 14], ll: [-42, 72], dy: 0 }),
  pose({ lean: 21, head: 6, ra: [-40, 98], la: [44, 104], rl: [30, 38], ll: [-22, 98], dy: -3 }),
  pose({ lean: 18, head: 4, ra: [4, 92], la: [4, 92], rl: [-4, 22], ll: [52, 112], dy: 2 }),
  pose({ lean: 16, head: 2, ra: [52, 102], la: [-52, 92], rl: [-44, 54], ll: [60, 46], dy: 6 }),
];
const mirror = (p: Pose): Pose => ({ ...p, ra: p.la, la: p.ra, rl: p.ll, ll: p.rl });
const RUN_CYCLE = [...RUN, ...RUN.map(mirror)];

/** Поза бега в момент t; период — полный двойной шаг. */
export function runPose(t: number, period = 0.56): Pose {
  const n = RUN_CYCLE.length;
  const x = ((t % period) / period) * n;
  const i = Math.floor(x);
  return mix(RUN_CYCLE[i % n]!, RUN_CYCLE[(i + 1) % n]!, x - i);
}

/** Пыль из-под ноги в момент контакта с землёй. */
export function dust(ctx: Ctx, x: number, g: number, t: number, period = 0.56): void {
  const phase = (t % (period / 2)) / (period / 2);
  ctx.save();
  ctx.fillStyle = `rgba(155,147,178,${0.45 * (1 - phase)})`;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x - 10 - phase * 18 - i * 7, g - 3 - phase * 6 - i * 2, 3 + phase * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ─── Скелет ──────────────────────────────────────────────────────────────────

export interface Skeleton {
  hip: Pt;
  sh: Pt;
  head: Pt;
  s: number;
  f: number;
  ra: [Pt, Pt];
  la: [Pt, Pt];
  rl: [Pt, Pt];
  ll: [Pt, Pt];
}

/** Направление кости: угол от вертикали вниз, вперёд — по взгляду фигуры. */
const dir = (a: number, f: number): Pt => [Math.sin(rad(a)) * f, Math.cos(rad(a))];

export function skeleton(p: Pose, x: number, ground: number, s: number, f: number): Skeleton {
  const B = BONES;
  const hipY = ground - (B.thigh + B.shin + p.dy) * s;
  const hip: Pt = [x, hipY];
  const sh: Pt = [
    hip[0] + Math.sin(rad(p.lean)) * f * B.torso * s,
    hip[1] - Math.cos(rad(p.lean)) * B.torso * s,
  ];
  const ha = p.lean + p.head;
  const head: Pt = [
    sh[0] + Math.sin(rad(ha)) * f * (B.neck + B.head) * s,
    sh[1] - Math.cos(rad(ha)) * (B.neck + B.head) * s,
  ];
  const limb = (root: Pt, [a, bend]: Limb, l1: number, l2: number, knee = false): [Pt, Pt] => {
    const d1 = dir(a, f);
    const j: Pt = [root[0] + d1[0] * l1 * s, root[1] + d1[1] * l1 * s];
    const d2 = dir(knee ? a - bend : a + bend, f);
    return [j, [j[0] + d2[0] * l2 * s, j[1] + d2[1] * l2 * s]];
  };
  return {
    hip,
    sh,
    head,
    s,
    f,
    ra: limb(sh, p.ra, B.upper, B.fore),
    la: limb(sh, p.la, B.upper, B.fore),
    rl: limb(hip, p.rl, B.thigh, B.shin, true),
    ll: limb(hip, p.ll, B.thigh, B.shin, true),
  };
}

export type Mood = 'smile' | 'fierce' | 'sad' | 'wow' | 'ko';

export interface FigureOptions {
  /** Масштаб: 1.5 — карточка галереи, крупнее — гардероб. */
  s?: number;
  /** Куда смотрит: 1 — вправо, −1 — влево. */
  f?: number;
  look: Look;
  t?: number;
  /** 0…1: рисует фигуру штрих за штрихом — «собирается из линий». */
  reveal?: number;
  alpha?: number;
  gloves?: boolean;
  noArms?: boolean;
  mood?: Mood | undefined;
  blink?: boolean;
}

/** Стикмен целиком: кости, голова, лицо, одежда и эффекты. Возвращает скелет — для реквизита. */
export function figure(ctx: Ctx, p: Pose, x: number, ground: number, o: FigureOptions): Skeleton {
  const s = o.s ?? 1.5;
  const f = o.f ?? 1;
  const lk = o.look;
  const t = o.t ?? 0;
  const k = skeleton(p, x, ground, s, f);
  const reveal = o.reveal ?? 1;
  ctx.save();
  if (p.spin) {
    ctx.translate(x, ground);
    ctx.rotate(rad(p.spin) * f);
    ctx.translate(-x, -ground);
  }
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const full = reveal >= 1;
  if (full) effectBehind(ctx, k, lk, t);
  if (full && lk.outfit === 'cape') cape(ctx, k, lk.color, t);
  if (full) backItems(ctx, k, lk, t);
  const lw = lk.lines === 'thick' ? 1.45 : 1;
  if (lk.lines === 'neon') {
    ctx.shadowColor = lk.color;
    ctx.shadowBlur = (9 * s) / 1.5;
  }
  const w = (n: number) => (n * lw * s) / 1.5;
  const segs: (() => void)[] = [
    () => poly(ctx, [k.hip, k.ll[0], k.ll[1]], lk.color, w(4.2), 0.55),
    () => poly(ctx, [k.sh, k.la[0], k.la[1]], lk.color, w(4.2), 0.55),
    () => poly(ctx, [k.hip, k.sh], lk.color, w(4.6)),
    // Одежда ложится на торс: задняя рука под ней, передняя рука и нога — поверх.
    () => {
      if (!full) return;
      const blur = ctx.shadowBlur;
      ctx.shadowBlur = 0;
      frontItems(ctx, k, lk, t);
      ctx.shadowBlur = blur;
    },
    () => poly(ctx, [k.hip, k.rl[0], k.rl[1]], lk.color, w(4.6)),
    () => poly(ctx, [k.sh, k.ra[0], k.ra[1]], lk.color, w(4.6)),
  ];
  if (o.noArms) {
    segs.splice(5, 1);
    segs.splice(1, 1);
  }
  const shown = Math.floor(reveal * (segs.length + 1));
  segs.slice(0, shown).forEach((draw) => draw());
  if (o.gloves && full) {
    for (const [hand, a] of [
      [k.la[1], 0.55],
      [k.ra[1], 1],
    ] as const) {
      ctx.globalAlpha = (o.alpha ?? 1) * a;
      ctx.fillStyle = lk.color;
      ctx.beginPath();
      ctx.arc(hand[0], hand[1], (4.6 * s) / 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = o.alpha ?? 1;
  }
  ctx.shadowBlur = 0;
  if (full && !o.noArms && !o.gloves) handItem(ctx, k, lk, t);
  if (shown >= 1 || full) head(ctx, k, lk, o, t);
  if (full && lk.outfit === 'scarf') scarf(ctx, k, lk, t);
  if (full) effectFront(ctx, k, lk, t);
  ctx.restore();
  return k;
}

export function poly(ctx: Ctx, pts: Pt[], color: string, width: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0]![0], pts[0]![1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.stroke();
  ctx.restore();
}

function head(ctx: Ctx, k: Skeleton, lk: Look, o: FigureOptions, t: number): void {
  const [hx, hy] = k.head;
  const r = BONES.head * k.s;
  const f = k.f;
  ctx.fillStyle = '#0d0b14';
  ctx.strokeStyle = lk.color;
  ctx.lineWidth = (4 * k.s) / 1.5;
  ctx.beginPath();
  ctx.arc(hx, hy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Глаза смотрят туда же, куда тело; раз в несколько секунд — моргание.
  const blink = o.blink ?? t % 3.4 > 3.28;
  const ex = hx + f * r * 0.32;
  const ey = hy - r * 0.08;
  ctx.fillStyle = lk.color;
  ctx.strokeStyle = lk.color;
  ctx.lineWidth = (1.8 * k.s) / 1.5;
  if (o.mood === 'ko') {
    for (const dx of [-0.28, 0.28]) {
      const cx = ex + dx * r;
      ctx.beginPath();
      ctx.moveTo(cx - 2.2, ey - 2.2);
      ctx.lineTo(cx + 2.2, ey + 2.2);
      ctx.moveTo(cx + 2.2, ey - 2.2);
      ctx.lineTo(cx - 2.2, ey + 2.2);
      ctx.stroke();
    }
  } else if (lk.face === 'stars' && !o.mood) {
    for (const dx of [-0.26, 0.3]) star(ctx, ex + dx * r, ey, r * 0.3, '#ffd23f', t * 2);
  } else if (lk.face !== 'sunglasses' || o.mood) {
    for (const dx of [-0.26, 0.3]) {
      ctx.beginPath();
      if (blink) {
        ctx.moveTo(ex + dx * r - 2, ey);
        ctx.lineTo(ex + dx * r + 2, ey);
        ctx.stroke();
      } else {
        ctx.arc(ex + dx * r, ey, (1.6 * k.s) / 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const mood = o.mood ?? (lk.face === 'fierce' ? 'fierce' : 'smile');
  ctx.beginPath();
  if (mood === 'sad')
    ctx.arc(ex + 0.02 * r, hy + r * 0.62, r * 0.28, Math.PI * 1.15, Math.PI * 1.85);
  else if (mood === 'wow') ctx.arc(ex + 0.02 * r, hy + r * 0.42, r * 0.14, 0, Math.PI * 2);
  else if (mood !== 'ko')
    ctx.arc(ex + 0.02 * r, hy + r * 0.2, r * 0.3, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  if (mood === 'fierce') {
    ctx.beginPath();
    ctx.moveTo(ex - 0.46 * r, ey - r * 0.38);
    ctx.lineTo(ex - 0.08 * r, ey - r * 0.2);
    ctx.moveTo(ex + 0.54 * r, ey - r * 0.38);
    ctx.lineTo(ex + 0.14 * r, ey - r * 0.2);
    ctx.stroke();
  }
  if (lk.face === 'glasses') {
    ctx.lineWidth = (1.4 * k.s) / 1.5;
    for (const dx of [-0.26, 0.3]) {
      ctx.beginPath();
      ctx.arc(ex + dx * r, ey, r * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  faceExtras(ctx, hx, hy, ex, ey, r, f, lk, k.s);
  hat(ctx, hx, hy, r, f, lk, t, k.s);
}

function faceExtras(
  ctx: Ctx,
  hx: number,
  hy: number,
  ex: number,
  ey: number,
  r: number,
  f: number,
  lk: Look,
  s: number,
): void {
  ctx.save();
  const acc = lk.accent;
  if (lk.face === 'sunglasses') {
    ctx.fillStyle = '#0d0b14';
    ctx.strokeStyle = lk.color;
    ctx.lineWidth = (1.4 * s) / 1.5;
    for (const dx of [-0.26, 0.3]) {
      ctx.beginPath();
      ctx.ellipse(ex + dx * r, ey, r * 0.27, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(ex - 0.02 * r, ey);
    ctx.lineTo(ex + 0.06 * r, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    for (const dx of [-0.26, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(ex + dx * r - 2, ey - 1.5);
      ctx.lineTo(ex + dx * r + 0.5, ey - 3);
      ctx.stroke();
    }
  } else if (lk.face === 'mask') {
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.moveTo(hx - r * 0.95, ey - r * 0.2);
    ctx.lineTo(hx + r * 0.95, ey - r * 0.2);
    ctx.lineTo(hx + r * 0.95, ey + r * 0.22);
    ctx.lineTo(hx - r * 0.95, ey + r * 0.22);
    ctx.closePath();
    for (const dx of [-0.26, 0.3]) {
      ctx.moveTo(ex + dx * r + r * 0.15, ey);
      ctx.arc(ex + dx * r, ey, r * 0.15, 0, Math.PI * 2);
    }
    ctx.fill('evenodd');
    ctx.fillStyle = lk.color;
    for (const dx of [-0.26, 0.3]) {
      ctx.beginPath();
      ctx.arc(ex + dx * r, ey, (1.4 * s) / 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lk.face === 'monocle') {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = (1.4 * s) / 1.5;
    const mx = ex + 0.3 * r;
    ctx.beginPath();
    ctx.arc(mx, ey, r * 0.27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx, ey + r * 0.27);
    ctx.quadraticCurveTo(mx + f * r * 0.2, ey + r * 0.9, hx - f * r * 0.2, hy + r * 1.3);
    ctx.stroke();
  } else if (lk.face === 'mustache') {
    ctx.strokeStyle = lk.color;
    ctx.lineWidth = (2.2 * s) / 1.5;
    const my = hy + r * 0.2;
    const mx = ex + 0.02 * r;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(mx - r * 0.3, my + r * 0.25, mx - r * 0.5, my - r * 0.05);
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(mx + r * 0.3, my + r * 0.25, mx + r * 0.5, my - r * 0.05);
    ctx.stroke();
  }
  ctx.restore();
}

export function star(ctx: Ctx, x: number, y: number, r: number, color: string, rot = 0): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Точка на торсе: 0 — бедро, 1 — плечо. И угол торса, чтобы одежда поворачивалась с телом. */
const onTorso = (k: Skeleton, u: number): Pt => [
  lerp(k.hip[0], k.sh[0], u),
  lerp(k.hip[1], k.sh[1], u),
];
const torsoAngle = (k: Skeleton): number =>
  Math.atan2(k.sh[1] - k.hip[1], k.sh[0] - k.hip[0]) + Math.PI / 2;

/** То, что за спиной: рюкзак, крылья. */
function backItems(ctx: Ctx, k: Skeleton, lk: Look, t: number): void {
  const s = k.s / 1.5;
  const f = k.f;
  ctx.save();
  if (lk.outfit === 'backpack') {
    const [x, y] = onTorso(k, 0.55);
    ctx.translate(x, y);
    ctx.rotate(torsoAngle(k));
    ctx.fillStyle = lk.accent;
    roundRect(ctx, f > 0 ? -18 * s : 7 * s, -12 * s, 11 * s, 22 * s, 4 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(13,11,20,0.35)';
    ctx.fillRect(f > 0 ? -16 * s : 9 * s, -2 * s, 7 * s, 5 * s);
  } else if (lk.outfit === 'wings') {
    const [x, y] = onTorso(k, 0.85);
    const flap = osc(t, 0.9, 0.35);
    for (const [side, a] of [
      [1, 0.9],
      [-1, 0.5],
    ] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-f * (0.5 + flap) * side * 0.6);
      ctx.globalAlpha *= a;
      ctx.fillStyle = '#f5f3fa';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-f * 30 * s, -26 * s, -f * 44 * s, -8 * s);
      ctx.quadraticCurveTo(-f * 30 * s, -4 * s, -f * 36 * s, 6 * s);
      ctx.quadraticCurveTo(-f * 20 * s, 2 * s, -f * 24 * s, 14 * s);
      ctx.quadraticCurveTo(-f * 10 * s, 6 * s, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

/** То, что поверх тела: майка, пояс, медаль, бабочка. */
function frontItems(ctx: Ctx, k: Skeleton, lk: Look, t: number): void {
  const s = k.s / 1.5;
  const acc = lk.accent;
  ctx.save();
  if (lk.outfit === 'jersey') {
    const [x, y] = onTorso(k, 0.55);
    ctx.translate(x, y);
    ctx.rotate(torsoAngle(k));
    ctx.fillStyle = acc;
    roundRect(ctx, -8 * s, -15 * s, 16 * s, 27 * s, 4 * s);
    ctx.fill();
    ctx.fillStyle = '#0d0b14';
    ctx.font = `900 ${11 * s}px Unbounded, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('7', 0, -1 * s);
  } else if (lk.outfit === 'belt') {
    const [x, y] = onTorso(k, 0.08);
    ctx.translate(x, y);
    ctx.rotate(torsoAngle(k));
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(-10 * s, -3 * s, 20 * s, 6 * s);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    star(ctx, 0, 0, 3.2 * s, '#b8860b');
  } else if (lk.outfit === 'medal') {
    const [nx, ny] = onTorso(k, 1);
    const [mx, my] = onTorso(k, 0.62);
    ctx.strokeStyle = acc;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(nx - 5 * s, ny);
    ctx.lineTo(mx, my);
    ctx.lineTo(nx + 5 * s, ny);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(mx, my + 3 * s, 5.5 * s + osc(t, 1.5, 0.3), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d0b14';
    ctx.font = `900 ${6 * s}px Unbounded, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1', mx, my + 3.4 * s);
  } else if (lk.outfit === 'bowtie') {
    const [x, y] = onTorso(k, 0.96);
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7 * s, y - 4 * s);
    ctx.lineTo(x - 7 * s, y + 4 * s);
    ctx.closePath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 7 * s, y - 4 * s);
    ctx.lineTo(x + 7 * s, y + 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Предмет в передней руке — повёрнут вдоль предплечья. */
function handItem(ctx: Ctx, k: Skeleton, lk: Look, t: number): void {
  if (lk.hand === 'none') return;
  const s = k.s / 1.5;
  const [hx, hy] = k.ra[1];
  const [ex, ey] = k.ra[0];
  const acc = lk.accent;
  const ang = Math.atan2(hy - ey, hx - ex);
  ctx.save();
  ctx.translate(hx, hy);
  if (lk.hand === 'flag') {
    ctx.strokeStyle = '#c4bbdd';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, 6 * s);
    ctx.lineTo(0, -34 * s);
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.moveTo(0, -34 * s);
    ctx.quadraticCurveTo(
      k.f * 10 * s,
      (-30 + osc(t, 0.5, 3)) * s,
      k.f * 20 * s,
      (-28 + osc(t, 0.4, 2)) * s,
    );
    ctx.lineTo(0, -20 * s);
    ctx.closePath();
    ctx.fill();
  } else if (lk.hand === 'shield') {
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(k.f * 3 * s, 0, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    ctx.fillStyle = '#0d0b14';
    ctx.font = `900 ${12 * s}px 'Golos Text', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('π', k.f * 3 * s, 1 * s);
  } else if (lk.hand === 'ball') {
    const bx = Math.cos(ang) * 6 * s;
    const by = Math.sin(ang) * 6 * s;
    ctx.fillStyle = '#f5f3fa';
    ctx.beginPath();
    ctx.arc(bx, by, 6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d0b14';
    ctx.beginPath();
    ctx.arc(bx, by, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (lk.hand === 'book') {
    ctx.rotate(ang - Math.PI / 2);
    ctx.fillStyle = '#4fd8ff';
    ctx.fillRect(-7 * s, -2 * s, 14 * s, 17 * s);
    ctx.fillStyle = '#f5f3fa';
    ctx.fillRect(-5 * s, 2 * s, 10 * s, 1.5 * s);
    ctx.fillRect(-5 * s, 6 * s, 10 * s, 1.5 * s);
  } else {
    ctx.rotate(ang);
    if (lk.hand === 'pencil') {
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(-4 * s, -2 * s, 18 * s, 4 * s);
      ctx.fillStyle = '#ff5c7a';
      ctx.fillRect(-7 * s, -2 * s, 3 * s, 4 * s);
      ctx.fillStyle = '#f5d2a0';
      ctx.beginPath();
      ctx.moveTo(14 * s, -2 * s);
      ctx.lineTo(20 * s, 0);
      ctx.lineTo(14 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
    } else if (lk.hand === 'ruler') {
      ctx.fillStyle = '#ffb23f';
      ctx.fillRect(-4 * s, -3 * s, 28 * s, 6 * s);
      ctx.strokeStyle = '#0d0b14';
      ctx.lineWidth = 1;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo((-1 + i * 4) * s, -3 * s);
        ctx.lineTo((-1 + i * 4) * s, (i % 2 ? -1 : 0) * s);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** Эффекты вокруг фигуры: позади тела — аура, огонь, радуга; спереди — искры, снег. */
function effectBehind(ctx: Ctx, k: Skeleton, lk: Look, t: number): void {
  const s = k.s / 1.5;
  const [cx, cy] = onTorso(k, 0.5);
  ctx.save();
  if (lk.effect === 'aura') {
    const r = (46 + osc(t, 1.6, 4)) * s;
    const g = ctx.createRadialGradient(cx, cy, 4 * s, cx, cy, r);
    g.addColorStop(0, lk.accent + '66');
    g.addColorStop(1, lk.accent + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6 * s, r * 0.8, r * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (lk.effect === 'fire') {
    const feet = [k.ll[1], k.rl[1]];
    for (let i = 0; i < 18; i++) {
      const life = (t * 1.4 + rnd(i)) % 1;
      const base = feet[i % 2]!;
      const px = base[0] + (rnd(i + 3) - 0.5) * 16 * s;
      const py = base[1] - life * 60 * s;
      ctx.globalAlpha = (1 - life) * 0.8;
      ctx.fillStyle = life < 0.35 ? '#ffd23f' : life < 0.7 ? '#ffb23f' : '#ff5c7a';
      ctx.beginPath();
      ctx.arc(px + osc(t + i, 0.6, 3), py, (6 * (1 - life) + 1.5) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (lk.effect === 'rainbow') {
    // Радужный шлейф: шесть лент тянутся волной из-за спины и тают к концу.
    const colors = ['#ff5c7a', '#ffb23f', '#ffd23f', '#4ade80', '#4fd8ff', '#8b6bff'];
    const [ox, oy] = onTorso(k, 0.62);
    const back = -k.f;
    const len = 70 * s;
    const steps = 22;
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6 * s;
    colors.forEach((c, i) => {
      ctx.strokeStyle = c;
      const off = (i - 2.5) * 3 * s;
      let prev: Pt = [ox, oy + off];
      for (let j = 1; j <= steps; j++) {
        const u = j / steps;
        const wave = Math.sin(u * 5 - t * 7 + i * 0.25) * 6 * s * u;
        const pt: Pt = [ox + back * u * len, oy + off + wave + u * u * 10 * s];
        ctx.globalAlpha = 0.85 * (1 - u);
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        ctx.lineTo(pt[0], pt[1]);
        ctx.stroke();
        prev = pt;
      }
    });
  }
  ctx.restore();
}

function effectFront(ctx: Ctx, k: Skeleton, lk: Look, t: number): void {
  const s = k.s / 1.5;
  const [cx, cy] = onTorso(k, 0.6);
  ctx.save();
  if (lk.effect === 'sparks') {
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.8 + rnd(i)) % 1;
      const a = rnd(i + 11) * Math.PI * 2;
      const d = (26 + rnd(i + 5) * 22) * s;
      sparkle(
        ctx,
        cx + Math.cos(a) * d,
        cy + Math.sin(a) * d * 1.2,
        (2 + 4 * Math.sin(ph * Math.PI)) * s,
        Math.sin(ph * Math.PI),
      );
    }
  } else if (lk.effect === 'snow') {
    ctx.fillStyle = '#f5f3fa';
    for (let i = 0; i < 14; i++) {
      const fall = (t * (12 + rnd(i) * 10) + rnd(i + 2) * 90) % 90;
      const px = cx + (rnd(i + 7) - 0.5) * 90 * s + osc(t + i, 2, 4);
      const py = cy - 55 * s + fall * s;
      ctx.globalAlpha = 0.8 * (1 - fall / 90);
      ctx.beginPath();
      ctx.arc(px, py, (1.2 + rnd(i + 9) * 1.6) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function hat(
  ctx: Ctx,
  hx: number,
  hy: number,
  r: number,
  f: number,
  lk: Look,
  t: number,
  s: number,
): void {
  ctx.save();
  ctx.lineWidth = (2.4 * s) / 1.5;
  const acc = lk.accent;
  switch (lk.hat) {
    case 'cap':
      ctx.fillStyle = lk.color;
      ctx.beginPath();
      ctx.arc(hx, hy - r * 0.42, r * 0.98, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(f > 0 ? hx : hx - r * 1.65, hy - r * 0.48, r * 1.65, r * 0.24);
      break;
    case 'crown': {
      ctx.fillStyle = '#ffd23f';
      const y = hy - r * 0.78;
      const w = r * 1.5;
      ctx.beginPath();
      ctx.moveTo(hx - w / 2, y);
      for (const [dx, dy] of [
        [-0.5, -0.9],
        [-0.25, -0.35],
        [0, -1],
        [0.25, -0.35],
        [0.5, -0.9],
        [0.5, 0],
      ] as const) {
        ctx.lineTo(hx + dx * w, y + dy * r * 0.7);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'band': {
      ctx.strokeStyle = '#ff5c7a';
      ctx.lineWidth = (3.4 * s) / 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, r * 0.98, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      const bx = hx - f * r * 0.95;
      const by = hy - r * 0.35;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(
        bx - f * 8,
        by + 2 + osc(t, 0.5, 3),
        bx - f * 14,
        by + 5 + osc(t, 0.4, 4),
      );
      ctx.stroke();
      break;
    }
    case 'headphones':
      ctx.strokeStyle = acc;
      ctx.lineWidth = (3 * s) / 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, r * 1.12, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = acc;
      for (const dx of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(hx + dx * r * 1.02, hy + r * 0.05, r * 0.28, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'cowboy':
      ctx.fillStyle = '#b07a44';
      ctx.beginPath();
      ctx.ellipse(hx, hy - r * 0.62, r * 1.75, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - r * 0.8, hy - r * 0.62);
      ctx.quadraticCurveTo(hx - r * 0.85, hy - r * 1.75, hx, hy - r * 1.45);
      ctx.quadraticCurveTo(hx + r * 0.85, hy - r * 1.75, hx + r * 0.8, hy - r * 0.62);
      ctx.fill();
      ctx.fillStyle = acc;
      ctx.fillRect(hx - r * 0.8, hy - r * 0.9, r * 1.6, r * 0.2);
      break;
    case 'viking':
      ctx.fillStyle = '#9b93b2';
      ctx.beginPath();
      ctx.arc(hx, hy - r * 0.3, r * 1.02, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#6f6689';
      ctx.fillRect(hx - r * 1.05, hy - r * 0.4, r * 2.1, r * 0.2);
      ctx.fillStyle = '#f5f3fa';
      for (const dx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(hx + dx * r * 0.85, hy - r * 0.55);
        ctx.quadraticCurveTo(hx + dx * r * 1.7, hy - r * 0.9, hx + dx * r * 1.55, hy - r * 1.8);
        ctx.quadraticCurveTo(hx + dx * r * 1.3, hy - r * 1.05, hx + dx * r * 0.7, hy - r * 0.95);
        ctx.fill();
      }
      break;
    case 'propeller': {
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(hx, hy - r * 0.42, r * 0.98, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(f > 0 ? hx : hx - r * 1.5, hy - r * 0.48, r * 1.5, r * 0.22);
      ctx.strokeStyle = '#c4bbdd';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(hx, hy - r * 1.4);
      ctx.lineTo(hx, hy - r * 1.9);
      ctx.stroke();
      const spin = Math.cos(t * 18);
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(hx, hy - r * 1.92, Math.abs(spin) * r * 1.1 + 1, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wizard':
      ctx.fillStyle = '#8b6bff';
      ctx.beginPath();
      ctx.moveTo(hx - r * 1.2, hy - r * 0.55);
      ctx.quadraticCurveTo(hx, hy - r * 0.8, hx + r * 1.2, hy - r * 0.55);
      ctx.lineTo(hx + f * r * 0.2, hy - r * 2.6);
      ctx.quadraticCurveTo(
        hx - f * r * 0.8,
        hy - r * 2.9 + osc(t, 1.2, 1.5),
        hx - f * r * 1.1,
        hy - r * 2.3,
      );
      ctx.lineTo(hx - r * 0.2 * f, hy - r * 2.2);
      ctx.closePath();
      ctx.fill();
      star(ctx, hx - f * r * 0.1, hy - r * 1.35, r * 0.28, '#ffd23f', t);
      break;
    case 'mohawk':
      ctx.fillStyle = acc;
      ctx.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = Math.PI * (1.18 + i * 0.128);
        const bx = hx + Math.cos(a) * r;
        const by = hy + Math.sin(a) * r;
        const tip: Pt = [
          hx + Math.cos(a) * r * 1.75,
          hy + Math.sin(a) * r * 1.75 + osc(t + i, 0.8, 0.8),
        ];
        if (i === 0) ctx.moveTo(bx, by);
        ctx.lineTo(tip[0], tip[1]);
        const a2 = Math.PI * (1.18 + (i + 0.5) * 0.128);
        ctx.lineTo(hx + Math.cos(a2) * r, hy + Math.sin(a2) * r);
      }
      ctx.closePath();
      ctx.fill();
      break;
    case 'halo':
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = (2.6 * s) / 1.5;
      ctx.shadowColor = '#ffd23f';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(hx, hy - r * 1.45 + osc(t, 1.6, 1.5), r * 0.85, r * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'grad':
      ctx.fillStyle = lk.color;
      ctx.beginPath();
      ctx.moveTo(hx - r * 1.4, hy - r * 0.95);
      ctx.lineTo(hx, hy - r * 1.45);
      ctx.lineTo(hx + r * 1.4, hy - r * 0.95);
      ctx.lineTo(hx, hy - r * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(hx, hy - r * 0.97);
      ctx.lineTo(hx + f * r * 1.2, hy - r * 0.7);
      ctx.lineTo(hx + f * r * 1.25, hy - r * 0.1 + osc(t, 0.8, 1.5));
      ctx.stroke();
      break;
  }
  ctx.restore();
}

function cape(ctx: Ctx, k: Skeleton, color: string, t: number): void {
  const [sx, sy] = k.sh;
  const s = k.s;
  const back = -k.f;
  ctx.save();
  ctx.globalAlpha *= 0.42;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(
    sx + back * (18 + osc(t, 0.6, 3)) * s,
    sy + 18 * s,
    sx + back * (22 + osc(t, 0.45, 6)) * s,
    sy + 42 * s,
  );
  ctx.lineTo(sx + back * (6 + osc(t, 0.5, 2)) * s, sy + 40 * s);
  ctx.quadraticCurveTo(sx + back * 2 * s, sy + 20 * s, sx, sy);
  ctx.fill();
  ctx.restore();
}

function scarf(ctx: Ctx, k: Skeleton, lk: Look, t: number): void {
  const [sx, sy] = k.sh;
  const f = k.f;
  const s = k.s;
  ctx.save();
  ctx.strokeStyle = lk.accent;
  ctx.lineWidth = (3.4 * s) / 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 5 * s, sy - 2 * s);
  ctx.lineTo(sx + 5 * s, sy - 2 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx - f * 3 * s, sy - 2 * s);
  ctx.quadraticCurveTo(
    sx - f * 12 * s,
    sy + osc(t, 0.5, 3) * s,
    sx - f * 20 * s,
    sy + (4 + osc(t, 0.35, 4)) * s,
  );
  ctx.stroke();
  ctx.restore();
}

/** Локоть по плечу и кисти (обратная кинематика двух звеньев); `side` — куда сгибать. */
export function elbow(sh: Pt, hand: Pt, l1: number, l2: number, side: number): Pt {
  const dx = hand[0] - sh[0];
  const dy = hand[1] - sh[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ang = Math.atan2(dy, dx) + side * a;
  return [sh[0] + Math.cos(ang) * l1, sh[1] + Math.sin(ang) * l1];
}

/**
 * x второго бойца, при котором его точка `getB` совпадёт с точкой `getA` первого — чтобы кулак
 * или нога в момент удара касались цели, а не били по воздуху.
 */
export function contactX(
  poseA: Pose,
  xA: number,
  fA: number,
  getA: (k: Skeleton) => Pt,
  poseB: Pose,
  fB: number,
  getB: (k: Skeleton) => Pt,
  g: number,
  s: number,
): number {
  const a = getA(skeleton(poseA, xA, g, s, fA));
  const b = getB(skeleton(poseB, 0, g, s, fB));
  return a[0] - b[0];
}
export const faceOf = (k: Skeleton): Pt => [
  k.head[0] + k.f * BONES.head * k.s * 0.9,
  k.head[1] + BONES.head * k.s * 0.2,
];
export const chinOf = (k: Skeleton): Pt => [
  k.head[0] + k.f * BONES.head * k.s * 0.5,
  k.head[1] + BONES.head * k.s * 0.85,
];
export const bellyOf = (k: Skeleton): Pt => {
  const p: Pt = [lerp(k.hip[0], k.sh[0], 0.35), lerp(k.hip[1], k.sh[1], 0.35)];
  return [p[0] + k.f * 3 * k.s, p[1]];
};

// ─── Реквизит ────────────────────────────────────────────────────────────────

export function ground(ctx: Ctx, W: number, y: number, color = 'rgba(255,255,255,0.14)'): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, y);
  ctx.lineTo(W - 12, y);
  ctx.stroke();
}

export interface TextOptions {
  weight?: number;
  align?: CanvasTextAlign;
  rot?: number;
  alpha?: number;
  stroke?: number;
}

/**
 * Надписи рисуются через готовые картинки. Размер надписи в сценах часто меняется каждый кадр
 * («VS» и «K.O.» влетают, формула сжимается): fillText тогда растеризует глифы заново на каждом
 * кадре — на телефоне это десятки миллисекунд работы видеокарты и заметные подвисания. Здесь
 * надпись один раз рисуется в маленький холст под размер в пикселях экрана (с шагом, чтобы
 * размеров было немного) и дальше просто выводится картинкой.
 */
interface Sprite {
  canvas: HTMLCanvasElement;
  /** Ширина самого текста — для выравнивания по краю. */
  textWidth: number;
}
const sprites = new Map<string, Sprite>();
const SPRITE_LIMIT = 240;
let fontReady = false;

function sprite(str: string, px: number, weight: number, color: string, stroke: number): Sprite {
  const key = `${str}|${px}|${weight}|${color}|${stroke}`;
  const cached = sprites.get(key);
  if (cached) return cached;
  const font = `${weight} ${px}px Unbounded, 'Arial Black', sans-serif`;
  const canvas = document.createElement('canvas');
  let ctx = canvas.getContext('2d')!;
  ctx.font = font;
  const textWidth = ctx.measureText(str).width;
  const pad = Math.ceil(stroke / 2) + 2;
  canvas.width = Math.ceil(textWidth) + pad * 2;
  canvas.height = Math.ceil(px * 1.4) + pad * 2;
  // Смена размера сбрасывает состояние контекста — настраиваем заново.
  ctx = canvas.getContext('2d')!;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const [cx, cy] = [canvas.width / 2, canvas.height / 2];
  if (stroke) {
    ctx.lineWidth = stroke;
    ctx.strokeStyle = '#0d0b14';
    ctx.strokeText(str, cx, cy);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, cx, cy);
  const made = { canvas, textWidth };
  // Пока шрифт не загрузился, надпись нарисована запасным — такую не запоминаем.
  fontReady ||= document.fonts?.check(`${weight} 12px Unbounded`) ?? true;
  if (fontReady) {
    if (sprites.size >= SPRITE_LIMIT) sprites.clear();
    sprites.set(key, made);
  }
  return made;
}

export function text(
  ctx: Ctx,
  str: string,
  x: number,
  y: number,
  size: number,
  color: string,
  o: TextOptions = {},
): void {
  if (size <= 0.5 || !str) return;
  ctx.save();
  if (o.rot) {
    ctx.translate(x, y);
    ctx.rotate(o.rot);
    x = 0;
    y = 0;
  }
  if (o.alpha !== undefined) ctx.globalAlpha = Math.max(0, o.alpha);
  // Масштаб холста в пиксели экрана: из него — размер картинки, чтобы надпись была чёткой.
  const m = ctx.getTransform();
  const scale = Math.hypot(m.a, m.b) || 1;
  const device = size * scale;
  const px = device < 40 ? Math.ceil(device) : Math.ceil(device / 4) * 4;
  const k = px / size;
  const { canvas, textWidth } = sprite(str, px, o.weight ?? 900, color, (o.stroke ?? 0) * k);
  const w = canvas.width / k;
  const h = canvas.height / k;
  const align = o.align ?? 'center';
  const shift =
    align === 'left' || align === 'start'
      ? textWidth / k / 2
      : align === 'center'
        ? 0
        : -textWidth / k / 2;
  ctx.drawImage(canvas, x + shift - w / 2, y - h / 2, w, h);
  ctx.restore();
}

export function heart(ctx: Ctx, x: number, y: number, r: number, color: string, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.scale(r / 12, r / 12);
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.bezierCurveTo(-14, 0, -8, -12, 0, -5);
  ctx.bezierCurveTo(8, -12, 14, 0, 0, 9);
  ctx.fill();
  ctx.restore();
}

export function burst(
  ctx: Ctx,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1,
  spikes = 9,
): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.5 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function confetti(ctx: Ctx, W: number, H: number, t: number, n = 34): void {
  const colors = ['#c8f53c', '#ff5c7a', '#8b6bff', '#4fd8ff', '#ffd23f'];
  for (let i = 0; i < n; i++) {
    const x = rnd(i) * W;
    const speed = 40 + rnd(i + 9) * 60;
    const y = ((t * speed + rnd(i + 3) * H) % (H + 20)) - 10;
    ctx.save();
    ctx.translate(x + osc(t + i, 1.3, 6), y);
    ctx.rotate(t * 3 + i);
    ctx.fillStyle = colors[i % colors.length]!;
    ctx.fillRect(-3, -1.5, 6, 3);
    ctx.restore();
  }
}

export function sparkle(ctx: Ctx, x: number, y: number, r: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function bar(ctx: Ctx, x: number, y: number, w: number, h: number, p: number): void {
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = '#ffd24a';
  roundRect(ctx, x, y, Math.max(h, w * p), h, h / 2);
  ctx.fill();
}

export function trophy(ctx: Ctx, x: number, y: number, s: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y - 20 * s);
  ctx.lineTo(x + 14 * s, y - 20 * s);
  ctx.quadraticCurveTo(x + 13 * s, y, x, y + 2 * s);
  ctx.quadraticCurveTo(x - 13 * s, y, x - 14 * s, y - 20 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 15 * s, y - 13 * s, 6 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(x + 15 * s, y - 13 * s, 6 * s, Math.PI * 1.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.fillRect(x - 2.5 * s, y, 5 * s, 9 * s);
  ctx.fillRect(x - 10 * s, y + 9 * s, 20 * s, 4 * s);
  ctx.restore();
}

export function box(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  lid: number,
  color = '#8b6bff',
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = '#ff5c7a';
  ctx.fillRect(x - 3, y - h, 6, h);
  ctx.translate(x - w / 2 - 2, y - h);
  ctx.rotate(-lid);
  ctx.fillStyle = color;
  ctx.fillRect(0, -7, w + 4, 7);
  ctx.fillStyle = '#ff5c7a';
  ctx.fillRect(w / 2 - 1, -7, 6, 7);
  ctx.restore();
}

export function stool(ctx: Ctx, x: number, y: number): void {
  ctx.strokeStyle = '#6f6689';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 26);
  ctx.lineTo(x + 14, y - 26);
  ctx.moveTo(x - 10, y - 26);
  ctx.lineTo(x - 14, y);
  ctx.moveTo(x + 10, y - 26);
  ctx.lineTo(x + 14, y);
  ctx.stroke();
}

export function sweat(ctx: Ctx, x: number, y: number, t: number, phase: number): void {
  const k = ((t + phase) % 0.9) / 0.9;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.fillStyle = '#4fd8ff';
  ctx.beginPath();
  ctx.arc(x, y + k * 14, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Туча из кругов — для молнии и снегопада. */
export function cloud(ctx: Ctx, x: number, y: number, r: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#3a2f52';
  for (const [dx, dy, rr] of [
    [-1.1, 0.2, 0.7],
    [-0.4, -0.3, 0.95],
    [0.5, -0.2, 0.85],
    [1.1, 0.25, 0.65],
    [0, 0.3, 0.9],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
