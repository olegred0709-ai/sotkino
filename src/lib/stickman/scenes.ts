import {
  BONES,
  P,
  bar,
  bellyOf,
  box,
  burst,
  chinOf,
  clamp01,
  confetti,
  contactX,
  dust,
  ease,
  elbow,
  faceOf,
  figure,
  ground,
  heart,
  keys,
  lerp,
  look,
  mix,
  osc,
  poly,
  rad,
  rnd,
  roundRect,
  runPose,
  skeleton,
  sparkle,
  star,
  stool,
  sweat,
  text,
  trophy,
  withPose,
  type Ctx,
  type Look,
  type Mood,
  type Pose,
  type Skeleton,
} from './engine';

/**
 * Сцены со стикменами — анимации из галереи, которые одобрили, с местом в приложении. Каждая
 * рисует кадр по времени t (секунды с начала показа) на полотне W×H: обычная сцена рассчитана на
 * ширину 300, широкая (`wide`) — на 420; Stage.svelte масштабирует её под свой холст.
 */

export interface Cast {
  /** Персонаж игрока. */
  me: Look;
  /** Соперник: в бою — его настоящий образ. */
  rival: Look;
  /** Подписи, которые зависят от игры: время раунда, прирост рейтинга, серия. */
  clock?: string;
  delta?: number;
  seconds?: number;
  streak?: number;
}

export interface Scene {
  /** Длина цикла: однократная сцена заканчивается здесь. */
  dur: number;
  wide?: boolean;
  draw(ctx: Ctx, W: number, H: number, t: number, cast: Cast): void;
}

const GREETINGS: [string, string][] = [
  ['Привет!', 'по-русски'],
  ['Hello!', 'по-английски'],
  ['¡Hola!', 'по-испански'],
  ['Сәлем!', 'по-казахски'],
  ['Bonjour!', 'по-французски'],
  ['Ciao!', 'по-итальянски'],
  ['Hallo!', 'по-немецки'],
  ['Salom!', 'по-узбекски'],
  ['Olá!', 'по-португальски'],
  ['こんにちは!', 'по-японски'],
  ['你好!', 'по-китайски'],
  ['Merhaba!', 'по-турецки'],
];
/** Приветствие при каждом открытии своё: начинаем с случайного языка. */
const greetingShift = Math.floor(Math.random() * GREETINGS.length);

const guardLoop = (x: number) =>
  keys(
    [
      [0, P.guard],
      [0.6, P.guard2],
      [1.2, P.guard],
    ],
    x % 1.2,
  );

/** Соперник, искажённый вокруг точки опоры: масштаб, поворот, сдвиг, дрожь. */
function rivalAt(
  ctx: Ctx,
  cast: Cast,
  p: Pose,
  x: number,
  g: number,
  o: {
    t: number;
    rot?: number;
    scale?: number;
    pivotUp?: number;
    dx?: number;
    dy?: number;
    mood?: Mood;
    alpha?: number;
  },
): Skeleton {
  ctx.save();
  const py = g - (o.pivotUp ?? 0);
  ctx.translate(x + (o.dx ?? 0), py + (o.dy ?? 0));
  ctx.rotate(o.rot ?? 0);
  ctx.scale(o.scale ?? 1, o.scale ?? 1);
  ctx.translate(-x, -py);
  const k = figure(ctx, p, x, g, {
    t: o.t,
    f: -1,
    look: cast.rival,
    gloves: true,
    s: 1.3,
    mood: o.mood ?? 'ko',
    alpha: o.alpha,
  });
  ctx.restore();
  return k;
}

const winnerPose = (T: number, gesture: Pose) =>
  keys(
    [
      [0, P.guard],
      [0.35, gesture],
      [2.2, gesture],
      [2.6, P.armsUp],
      [4, P.armsUp],
    ],
    T,
  );

/** Удар кулаком в лицо: `a` бьёт слева направо, `b` получает. Общий для «моего» и «чужого». */
function punchScene(ctx: Ctx, W: number, H: number, t: number, a: Look, b: Look, label: string) {
  const g = H * 0.86;
  const T = t % 2;
  const s = 1.3;
  const xA = W * 0.36;
  ground(ctx, W, g);
  const step = T > 0.45 && T < 1.1 ? 8 : 0;
  // Соперник стоит ровно там, где его лицо встречает кулак на пике удара.
  const xB = contactX(P.jab, xA + 8, 1, (k) => k.ra[1], P.guard, -1, faceOf, g, s);
  const pa = keys(
    [
      [0, P.guard],
      [0.45, P.guard2],
      [0.6, P.jab],
      [0.85, P.jab],
      [1.25, P.guard],
      [2, P.guard],
    ],
    T,
  );
  const pb = keys(
    [
      [0, P.guard],
      [0.58, P.guard],
      [0.68, P.hit],
      [1.1, P.hit],
      [1.5, P.guard],
      [2, P.guard],
    ],
    T,
  );
  const recoil = T > 0.6 && T < 1.5 ? Math.sin(clamp01((T - 0.6) / 0.9) * Math.PI) * 14 : 0;
  figure(ctx, pa, xA + step, g, { t, gloves: true, s, look: a });
  figure(ctx, pb, xB + recoil, g, {
    t,
    f: -1,
    look: b,
    gloves: true,
    s,
    mood: T > 0.6 && T < 1.2 ? 'wow' : undefined,
  });
  if (T > 0.58 && T < 1.05) {
    const hit = skeleton(P.jab, xA + 8, g, s, 1).ra[1];
    const k = (T - 0.58) / 0.47;
    burst(ctx, hit[0] + 4, hit[1], 16 + k * 10, '#ffd23f', 1 - k);
    text(ctx, 'БАМ!', hit[0] + 4, hit[1] - 26 - k * 8, 11, '#ffd23f', { alpha: 1 - k, stroke: 4 });
  }
  if (label && T > 0.7 && T < 1.6) {
    text(ctx, label, xA, g - 118 - (T - 0.7) * 20, 12, '#ffd24a', { alpha: 1 - (T - 0.7) / 0.9 });
  }
}

/** Промах с разбитым сердцем: `a` бьёт мимо, `b` уклоняется. */
function missScene(ctx: Ctx, W: number, H: number, t: number, a: Look, b: Look, mirror: boolean) {
  const g = H * 0.86;
  const T = t % 2;
  ground(ctx, W, g);
  // Зеркальная сцена: промахивается соперник справа.
  if (mirror) {
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }
  const pa = keys(
    [
      [0, P.guard],
      [0.4, P.punch],
      [0.6, P.stumble],
      [1.1, P.stumble],
      [1.5, P.guard],
      [2, P.guard],
    ],
    T,
  );
  const pb = keys(
    [
      [0, P.guard],
      [0.35, P.dodge],
      [0.9, P.dodge],
      [1.3, P.guard],
      [2, P.guard],
    ],
    T,
  );
  figure(ctx, pa, W * 0.38 + (T > 0.4 && T < 1.2 ? 16 : 0), g, {
    t,
    gloves: true,
    s: 1.3,
    look: a,
    mood: T > 0.5 && T < 1.4 ? 'sad' : undefined,
  });
  figure(ctx, pb, W * 0.64, g, { t, f: -1, look: b, gloves: true, s: 1.3 });
  if (mirror) ctx.restore();
  if (T > 0.55 && T < 1.8) {
    const k = (T - 0.55) / 1.25;
    const hx = mirror ? W * 0.6 : W * 0.4;
    const hy = g - 110 - k * 24;
    heart(ctx, hx, hy, 12, '#ff5c7a', 1 - k);
    ctx.save();
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = '#0d0b14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, hy - 8);
    ctx.lineTo(hx - 3, hy);
    ctx.lineTo(hx + 2, hy + 6);
    ctx.stroke();
    ctx.restore();
  }
}

export const SCENES = {
  // ─── Вход ───
  /** Экран входа: выбегает и машет, приветствие каждый раз на новом языке. */
  hello: {
    dur: 4,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.82;
      ground(ctx, W, g);
      const T = t % 4;
      const runEnd = 1.3;
      const x = lerp(-30, W * 0.42, ease(clamp01(T / runEnd)));
      const p =
        T < runEnd
          ? runPose(T)
          : keys(
              [
                [runEnd, P.stand],
                [1.5, P.wave1],
                [1.75, P.wave2],
                [2, P.wave1],
                [2.25, P.wave2],
                [2.5, P.wave1],
                [2.9, P.stand],
                [4, P.stand],
              ],
              T,
            );
      if (T < runEnd) dust(ctx, x, g, T);
      figure(ctx, p, x, g, { t, look: me });
      const [hi, lang] = GREETINGS[(Math.floor(t / 4) + greetingShift) % GREETINGS.length]!;
      const fade = clamp01((T - 1.6) * 4) * clamp01((3.2 - T) * 4);
      if (T > 1.6 && T < 3.2) {
        text(ctx, hi, x + 70, g - 92, 15, '#f5f3fa', { alpha: fade });
        text(ctx, lang, x + 70, g - 74, 9, '#9b93b2', { alpha: fade, weight: 500 });
      }
    },
  },

  /** Главное меню: персонаж стоит, дышит и иногда машет. */
  home: {
    dur: 6,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.9;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.ellipse(W / 2, g, 46, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      const p = keys(
        [
          [0, P.stand],
          [3.4, P.stand],
          [3.8, P.wave1],
          [4.1, P.wave2],
          [4.4, P.wave1],
          [4.7, P.wave2],
          [5.1, P.stand],
          [6, P.stand],
        ],
        t % 6,
      );
      figure(ctx, withPose(p, { lean: p.lean + osc(t, 3, 1.5) }), W / 2, g, {
        t,
        s: 1.35,
        look: me,
      });
    },
  },

  /** «Вот твой персонаж»: собирается из линий и прыгает. Один раз после регистрации. */
  assemble: {
    dur: 3.2,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.84;
      const T = Math.min(t, 3.2);
      ground(ctx, W, g);
      const reveal = clamp01(T / 1.3);
      const p =
        T < 1.45
          ? P.stand
          : keys(
              [
                [1.45, P.stand],
                [1.75, P.crouch],
                [1.98, P.jump],
                [2.2, withPose(P.jump, { dy: 30 })],
                [2.45, P.crouch],
                [2.85, P.stand],
                [3.2, P.stand],
              ],
              T,
            );
      figure(ctx, p, W / 2, g, { t, reveal, look: me });
      if (T > 1.4 && T < 2.2) {
        for (let i = 0; i < 6; i++) {
          sparkle(
            ctx,
            W / 2 + Math.cos(i) * 55,
            g - 60 + Math.sin(i * 2) * 40,
            5,
            1 - (T - 1.4) / 0.8,
          );
        }
      }
    },
  },

  /** Примеряет образы — витрина гардероба в магазине. */
  outfits: {
    dur: 4,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.84;
      ground(ctx, W, g);
      const looks: Partial<Look>[] = [
        { hat: 'cap', outfit: 'cape' },
        { hat: 'crown', outfit: 'none', face: 'sunglasses' },
        { hat: 'grad', outfit: 'scarf', hand: 'book' },
        { hat: 'wizard', outfit: 'wings', effect: 'sparks' },
      ];
      const i = Math.floor(t) % looks.length;
      const T = t % 1;
      const lk = { ...me, ...looks[i] };
      const p = keys(
        [
          [0, P.crouch],
          [0.25, P.armsUp],
          [0.6, P.stand],
        ],
        T,
      );
      figure(ctx, p, W / 2, g, { t, look: lk });
      if (T < 0.25) {
        ctx.fillStyle = 'rgba(245,243,250,0.35)';
        for (let j = 0; j < 8; j++) {
          ctx.beginPath();
          ctx.arc(
            W / 2 + Math.cos(j) * 30 * (1 + T * 3),
            g - 70 + Math.sin(j) * 26 * (1 + T * 3),
            7 * (1 - T * 3),
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    },
  },

  // ─── Загрузка ───
  runLoop: {
    dur: 0.56,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.82;
      ground(ctx, W, g);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = W - ((t * 220 + i * 70) % (W + 40));
        ctx.beginPath();
        ctx.moveTo(x, g - 20 - i * 12);
        ctx.lineTo(x + 26, g - 20 - i * 12);
        ctx.stroke();
      }
      dust(ctx, W / 2, g, t);
      figure(ctx, runPose(t), W / 2, g, { t, look: me });
    },
  },

  juggle: {
    dur: 1.2,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.92;
      const T = t % 1.2;
      ground(ctx, W, g);
      // Каскад из двух цифр: бросок 0,45 с, в руке 0,15 с.
      const FLY = 0.45;
      const HOLD = 0.15;
      const CYCLE = 1.2;
      const since = (at: number) => (((T - at) % CYCLE) + CYCLE) % CYCLE;
      const pulse = (at: number) => (since(at) < 0.18 ? Math.sin((since(at) / 0.18) * Math.PI) : 0);
      const dip = (at: number) => (since(at) < 0.15 ? Math.sin((since(at) / 0.15) * Math.PI) : 0);
      const throwR = pulse(0) + pulse(0.9);
      const throwL = pulse(0.3) + pulse(0.6);
      const catchR = dip(0.75) + dip(1.05);
      const catchL = dip(0.45) + dip(0.15);
      const p = withPose(P.stand, {
        head: -16,
        ra: [58 + throwR * 28 - catchR * 12, 58 - throwR * 30 + catchR * 10],
        la: [22 + throwL * 30 - catchL * 12, 92 - throwL * 34 + catchL * 10],
      });
      const k = figure(ctx, p, W / 2, g, { t, s: 1.2, look: me });
      const hand = { R: k.ra[1], L: k.la[1] };
      const routes: Record<string, [number, 'R' | 'L', 'R' | 'L'][]> = {
        '6': [
          [0, 'R', 'L'],
          [0.6, 'L', 'R'],
        ],
        '7': [
          [0.3, 'L', 'R'],
          [0.9, 'R', 'L'],
        ],
      };
      const colors: Record<string, string> = { '6': '#ffd24a', '7': '#ff5c7a' };
      for (const [digit, legs] of Object.entries(routes)) {
        let pos: [number, number] | null = null;
        for (const [at, from, to] of legs) {
          const d = since(at);
          if (d < FLY) {
            const u = d / FLY;
            const a = hand[from];
            const b = hand[to];
            pos = [
              lerp(a[0], b[0], u) + Math.sin(u * Math.PI) * (from === 'R' ? 10 : -10),
              lerp(a[1], b[1], u) - 4 * 62 * u * (1 - u) - 10,
            ];
          } else if (d < FLY + HOLD && !pos) {
            pos = [hand[to][0], hand[to][1] - 10];
          }
        }
        if (!pos) continue;
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = colors[digit]!;
        ctx.beginPath();
        ctx.arc(pos[0], pos[1], 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        text(ctx, digit, pos[0], pos[1] + 1, 24, colors[digit]!, { stroke: 5 });
      }
    },
  },

  pushBar: {
    dur: 3.4,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      const T = t % 3.4;
      const p = clamp01(T / 3);
      ground(ctx, W, g);
      const pose = keys(
        [
          [0, P.push],
          [0.25, P.push2],
          [0.5, P.push],
        ],
        T % 0.5,
      );
      const s = 1.3;
      const k = skeleton(pose, 0, g, s, 1);
      const reach = Math.max(k.ra[1][0], k.la[1][0]);
      const barH = 24;
      const barY = Math.min(k.ra[1][1], k.la[1][1]) - barH / 2;
      const barW = 120;
      const bx = lerp(W * 0.3, W - 16, p) - barW;
      figure(ctx, pose, bx - reach, g, { t, s, look: me });
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      roundRect(ctx, bx, barY, barW, barH, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd24a';
      roundRect(ctx, bx, barY, Math.max(16, barW * p), barH, 8);
      ctx.fill();
      text(
        ctx,
        `${Math.round(p * 100)}%`,
        bx + barW / 2,
        barY + barH / 2 + 0.5,
        10,
        p > 0.5 ? '#0d0b14' : '#f5f3fa',
        {
          weight: 700,
        },
      );
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const lx = bx - reach - 30 - i * 16 - ((T * 60) % 16);
        ctx.beginPath();
        ctx.moveTo(lx, g - 30 - i * 14);
        ctx.lineTo(lx - 14, g - 30 - i * 14);
        ctx.stroke();
      }
    },
  },

  hangBar: {
    dur: 1.8,
    draw(ctx, W, H, t, { me }) {
      const REP = 1.8;
      const s = 1.3;
      const rep = Math.floor(t / REP);
      const T = t % REP;
      const barY = H * 0.2;
      const l1 = BONES.upper * s;
      const l2 = BONES.fore * s;
      const p = ((rep % 10) + ease(clamp01((T - 0.2) / 0.6))) / 10;
      bar(ctx, 30, barY - 6, W - 60, 12, p);
      // 0 — висит на прямых руках, 1 — подбородок над перекладиной.
      const up =
        T < 0.2
          ? 0
          : T < 0.8
            ? ease((T - 0.2) / 0.6)
            : T < 1.0
              ? 1
              : T < 1.6
                ? 1 - ease((T - 1.0) / 0.6)
                : 0;
      const gripX = W / 2 + 8;
      const shX = W / 2 - 2 + up * 2;
      const shY = barY + lerp(l1 + l2 - 1.5, 6, up);
      const pose = withPose(P.hang, {
        lean: lerp(2, -9, up),
        head: lerp(4, -22, up),
        rl: [lerp(14, 34, up), lerp(60, 84, up)],
        ll: [lerp(-2, 16, up), lerp(72, 92, up)],
      });
      const hipY = shY + BONES.torso * s * Math.cos(rad(pose.lean));
      const g = hipY + (BONES.thigh + BONES.shin) * s;
      const bodyX = shX - Math.sin(rad(pose.lean)) * BONES.torso * s;
      figure(ctx, pose, bodyX, g, { t, s, noArms: true, look: me });
      // Кисти держат перекладину, локти сгибаются вперёд-вниз, как у человека в профиль.
      const sh = skeleton(pose, bodyX, g, s, 1).sh;
      for (const [hx, alpha] of [
        [gripX + 3, 0.55],
        [gripX, 1],
      ] as const) {
        const hand: [number, number] = [hx, barY];
        poly(ctx, [sh, elbow(sh, hand, l1, l2, 1), hand], me.color, (4.6 * s) / 1.5, alpha);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = me.color;
        ctx.beginPath();
        ctx.arc(hand[0], hand[1], (3.2 * s) / 1.5 + 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      text(ctx, `×${(rep % 10) + (T >= 0.8 ? 1 : 0)}`, W - 36, barY + 34, 14, '#ffd24a');
    },
  },

  // ─── Поиск ───
  /** Бой с тенью: сначала серия ударов, потом уклоны. */
  warmup: {
    dur: 2.4,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.84;
      ground(ctx, W, g);
      const T = t % 2.4;
      const combo = keys(
        [
          [0, P.guard],
          [0.15, P.punch],
          [0.3, P.guard],
          [0.45, P.punch],
          [0.6, P.guard],
          [0.78, P.cross],
          [1, P.guard],
          [1.25, P.dodge],
          [1.5, P.guard],
          [1.75, P.duck],
          [2, P.guard],
          [2.4, P.guard],
        ],
        T,
      );
      const shadow = keys(
        [
          [0, P.guard],
          [1.1, P.guard],
          [1.25, P.punch],
          [1.45, P.guard],
          [1.7, P.kick],
          [1.95, P.guard],
          [2.4, P.guard],
        ],
        T,
      );
      figure(ctx, combo, W * 0.3, g, { t, gloves: true, look: me });
      figure(ctx, shadow, W * 0.74, g, { t, f: -1, gloves: true, alpha: 0.22, look: me });
    },
  },

  // ─── Старт ───
  /** Соперник найден: оба выбегают на ринг, «VS». */
  faceoff: {
    dur: 3,
    draw(ctx, W, H, t, { me, rival }) {
      const g = H * 0.84;
      const T = Math.min(t, 3);
      ground(ctx, W, g);
      const walk = ease(clamp01(T / 1));
      const p =
        T < 1
          ? runPose(T)
          : keys(
              [
                [1, P.stand],
                [1.3, P.guard],
              ],
              T,
            );
      const x1 = lerp(-20, W * 0.3, walk);
      const x2 = lerp(W + 20, W * 0.7, walk);
      if (T < 1) {
        dust(ctx, x1, g, T);
        ctx.save();
        ctx.translate(x2 * 2, 0);
        ctx.scale(-1, 1);
        dust(ctx, x2, g, T);
        ctx.restore();
      }
      figure(ctx, p, x1, g, { t, gloves: T > 1, look: me });
      figure(ctx, p, x2, g, { t, f: -1, look: rival, gloves: T > 1 });
      if (T > 1.1) {
        const k = clamp01((T - 1.1) / 0.25);
        const shake = T < 1.5 ? osc(t, 0.05, 3) : 0;
        text(ctx, 'VS', W / 2 + shake, H * 0.38, lerp(70, 34, k), '#ffd24a', {
          stroke: 6,
          alpha: k,
        });
      }
    },
  },

  // ─── Бой: полоса под задачей ───
  idle: {
    dur: 1.2,
    wide: true,
    draw(ctx, W, H, t, { me, rival }) {
      const g = H * 0.86;
      ground(ctx, W, g);
      figure(ctx, guardLoop(t), W * 0.36, g, { t, gloves: true, s: 1.3, look: me });
      figure(ctx, guardLoop(t + 0.4), W * 0.64, g, { t, f: -1, look: rival, gloves: true, s: 1.3 });
    },
  },

  /** Последние 30 секунд раунда: пот и часы. */
  hurry: {
    dur: 0.6,
    wide: true,
    draw(ctx, W, H, t, { me, rival, clock }) {
      const g = H * 0.86;
      ground(ctx, W, g);
      const b = (x: number) =>
        keys(
          [
            [0, P.guard],
            [0.3, P.guard2],
            [0.6, P.guard],
          ],
          x % 0.6,
        );
      const k1 = figure(ctx, b(t), W * 0.36, g, { t, gloves: true, s: 1.3, mood: 'wow', look: me });
      const k2 = figure(ctx, b(t + 0.2), W * 0.64, g, {
        t,
        f: -1,
        look: rival,
        gloves: true,
        s: 1.3,
        mood: 'wow',
      });
      [k1, k2].forEach((k, i) => {
        sweat(ctx, k.head[0] - 12, k.head[1] - 6, t, i * 0.3);
        sweat(ctx, k.head[0] + 12, k.head[1] - 10, t, 0.45 + i * 0.2);
      });
      if (clock) text(ctx, clock, W / 2, H * 0.2, 16, '#ff5c7a', { alpha: 0.5 + osc(t, 0.6, 0.5) });
    },
  },

  /** Мой неверный ответ: промах и разбитое сердце. */
  myMiss: {
    dur: 2,
    wide: true,
    draw: (ctx, W, H, t, { me, rival }) => missScene(ctx, W, H, t, me, rival, false),
  },

  /** Соперник ошибся: промахивается он. */
  rivalMiss: {
    dur: 2,
    wide: true,
    draw: (ctx, W, H, t, { me, rival }) => missScene(ctx, W, H, t, rival, me, true),
  },

  /** Раунд мой: удар достаёт до лица соперника. */
  myHit: {
    dur: 2,
    wide: true,
    draw: (ctx, W, H, t, { me, rival }) => punchScene(ctx, W, H, t, me, rival, '+1 раунд'),
  },

  /** Раунд забрал соперник: пинок в корпус. */
  rivalHit: {
    dur: 2,
    wide: true,
    draw(ctx, W, H, t, { me, rival }) {
      const g = H * 0.86;
      const T = t % 2;
      const s = 1.3;
      const xB = W * 0.64;
      ground(ctx, W, g);
      const xA = contactX(P.kick, xB, -1, (k) => k.rl[1], P.guard, 1, bellyOf, g, s);
      const a = keys(
        [
          [0, P.guard],
          [0.55, P.guard],
          [0.66, P.hit],
          [1.1, P.hit],
          [1.5, P.guard],
          [2, P.guard],
        ],
        T,
      );
      const b = keys(
        [
          [0, P.guard],
          [0.4, P.guard2],
          [0.6, P.kick],
          [0.85, P.kick],
          [1.3, P.guard],
          [2, P.guard],
        ],
        T,
      );
      const recoil = T > 0.6 && T < 1.5 ? Math.sin(clamp01((T - 0.6) / 0.9) * Math.PI) * 14 : 0;
      figure(ctx, a, xA - recoil, g, {
        t,
        gloves: true,
        s,
        look: me,
        mood: T > 0.6 && T < 1.2 ? 'wow' : undefined,
      });
      figure(ctx, b, xB, g, { t, f: -1, look: rival, gloves: true, s });
      if (T > 0.6 && T < 1.05) {
        const foot = skeleton(P.kick, xB, g, s, -1).rl[1];
        burst(ctx, foot[0], foot[1], 16, '#ff5c7a', 1 - (T - 0.6) / 0.45);
      }
    },
  },

  /** Быстрый верный ответ: сальто вокруг центра тела. */
  salto: {
    dur: 2,
    wide: true,
    draw(ctx, W, H, t, { me, rival, seconds }) {
      const g = H * 0.86;
      const T = t % 2;
      const s = 1.3;
      ground(ctx, W, g);
      figure(ctx, P.guard, W * 0.68, g, {
        t,
        f: -1,
        look: rival,
        gloves: true,
        s,
        mood: T > 0.3 && T < 1.3 ? 'wow' : undefined,
      });
      const x = W * 0.36;
      const air = clamp01((T - 0.32) / 0.66);
      const h = Math.sin(air * Math.PI) * 60;
      if (T < 0.32 || T > 0.98) {
        const p =
          T < 0.32
            ? keys(
                [
                  [0, P.guard],
                  [0.32, P.crouch],
                ],
                T,
              )
            : keys(
                [
                  [0.98, P.crouch],
                  [1.3, P.armsUp],
                  [2, P.armsUp],
                ],
                T,
              );
        figure(ctx, p, x, g, { t, gloves: true, s, look: me });
      } else {
        const gy = g - h - 6;
        const k = skeleton(P.tuck, x, gy, s, 1);
        const pts = [k.head, k.sh, k.hip, k.ra[1], k.la[1], k.rl[1], k.ll[1]];
        const xs = pts.map((p) => p[0]);
        const ys = pts.map((p) => p[1]);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-ease(air) * Math.PI * 2);
        ctx.translate(-cx, -cy);
        figure(ctx, P.tuck, x, gy, { t, gloves: true, s, look: me });
        ctx.restore();
      }
      if (seconds !== undefined && T > 0.9 && T < 1.9) {
        text(ctx, `⚡ ${seconds} с!`, x, g - 130 - (T - 0.9) * 10, 14, '#ffd24a', {
          alpha: 1 - (T - 0.9),
        });
      }
    },
  },

  // ─── Пауза между раундами ───
  rest: {
    dur: 2.4,
    draw(ctx, W, H, t, { me, rival }) {
      const g = H * 0.88;
      ground(ctx, W, g);
      [0, 1, 2].forEach((i) => {
        ctx.strokeStyle = ['#ff5c7a', '#f5f3fa', '#8b6bff'][i]!;
        ctx.lineWidth = 3;
        const y = g - 102 + i * 26;
        ctx.beginPath();
        ctx.moveTo(16, y);
        ctx.quadraticCurveTo(W / 2, y + 3 + i, W - 16, y);
        ctx.stroke();
      });
      ctx.strokeStyle = '#6f6689';
      ctx.lineWidth = 6;
      for (const x of [16, W - 16]) {
        ctx.beginPath();
        ctx.moveTo(x, g);
        ctx.lineTo(x, g - 108);
        ctx.stroke();
      }
      stool(ctx, W * 0.2, g);
      stool(ctx, W * 0.8, g);
      const breathe = (x: number) =>
        withPose(P.tired, {
          lean: P.tired.lean + osc(x, 1.2, 4),
          head: P.tired.head + osc(x, 1.2, 3),
        });
      const a = figure(ctx, breathe(t), W * 0.2, g, { t, gloves: true, mood: 'wow', look: me });
      const b = figure(ctx, breathe(t + 0.6), W * 0.8, g, {
        t,
        f: -1,
        look: rival,
        gloves: true,
        mood: 'wow',
      });
      // Полотенце на голове соперника.
      ctx.save();
      ctx.fillStyle = 'rgba(245,243,250,0.85)';
      const [hx, hy] = b.head;
      const r = BONES.head * 1.5;
      ctx.beginPath();
      ctx.moveTo(hx - r * 1.2, hy + r * 1.2);
      ctx.quadraticCurveTo(hx - r * 1.3, hy - r * 1.5, hx, hy - r * 1.25);
      ctx.quadraticCurveTo(hx + r * 1.3, hy - r * 1.5, hx + r * 1.2, hy + r * 1.2);
      ctx.lineTo(hx + r * 0.8, hy - r * 0.2);
      ctx.lineTo(hx - r * 0.8, hy - r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      [a, b].forEach((k, i) => {
        sweat(ctx, k.head[0] + 13, k.head[1] - 4, t, i * 0.4);
        sweat(ctx, k.head[0] - 13, k.head[1] - 8, t, 0.5 + i * 0.3);
      });
    },
  },

  // ─── Итог матча ───
  /** Победный раунд без фаталити: апперкот и «K.O.». */
  finisher: {
    dur: 3.2,
    wide: true,
    draw(ctx, W, H, t, { me, rival }) {
      const g = H * 0.86;
      const T = Math.min(t, 3.2);
      const s = 1.3;
      const xA = W * 0.36;
      ground(ctx, W, g);
      const hitPose = mix(P.crouch, P.upper, 0.62);
      const xB = contactX(hitPose, xA, 1, (k) => k.ra[1], P.guard, -1, chinOf, g, s);
      const a = keys(
        [
          [0, P.guard],
          [0.35, P.crouch],
          [0.52, hitPose],
          [0.7, P.upper],
          [1.2, P.upper],
          [1.6, P.armsUp],
          [3.2, P.armsUp],
        ],
        T,
      );
      figure(ctx, a, xA, g, { t, gloves: true, s, look: me });
      const fly = clamp01((T - 0.52) / 1.05);
      const arc = Math.sin(fly * Math.PI) * 58;
      const b = T < 0.52 ? P.guard : T < 1.57 ? P.hit : P.lie;
      figure(ctx, b, xB + fly * 34, g - (T < 1.57 ? arc : 0), {
        t,
        f: -1,
        look: rival,
        gloves: true,
        s,
        mood: T > 0.52 ? 'ko' : undefined,
      });
      if (T > 0.5 && T < 0.9) {
        const hit = skeleton(hitPose, xA, g, s, 1).ra[1];
        burst(ctx, hit[0], hit[1], 18, '#ffd23f', 1 - (T - 0.5) / 0.4);
      }
      if (T > 1.6) {
        text(ctx, 'K.O.', W * 0.78, H * 0.24, lerp(56, 28, clamp01((T - 1.6) / 0.2)), '#ffd24a', {
          stroke: 6,
          rot: -0.12,
        });
      }
    },
  },

  victory: {
    dur: 1.2,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      ground(ctx, W, g);
      confetti(ctx, W, H, t);
      const T = t % 1.2;
      const p = keys(
        [
          [0, P.crouch],
          [0.25, P.jump],
          [0.6, P.armsUp],
          [0.9, P.crouch],
          [1.2, P.crouch],
        ],
        T,
      );
      figure(ctx, p, W * 0.42, g, { t, look: me });
      trophy(ctx, W * 0.78, g - 12, 1.1);
    },
  },

  /** Серия побед: бег с огненным следом. */
  fireTrail: {
    dur: 0.48,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      ground(ctx, W, g);
      const x = W * 0.58;
      for (let i = 0; i < 26; i++) {
        const life = (t * 1.6 + rnd(i)) % 1;
        const px = x - 18 - life * 120 - rnd(i + 5) * 10;
        const py = g - 20 - rnd(i + 7) * 55 - life * 18;
        ctx.fillStyle = life < 0.4 ? '#ffd23f' : life < 0.7 ? '#ffb23f' : '#ff5c7a';
        ctx.globalAlpha = (1 - life) * 0.85;
        ctx.beginPath();
        ctx.arc(px, py, 7 * (1 - life) + 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      dust(ctx, x, g, t);
      figure(ctx, runPose(t, 0.48), x, g, { t, look: me });
    },
  },

  /** Поражение: грустит, встаёт и показывает большой палец. */
  defeat: {
    dur: 4,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      const T = Math.min(t, 4);
      ground(ctx, W, g);
      const p = keys(
        [
          [0, P.sad],
          [1.6, P.sad],
          [2.2, P.crouch],
          [2.6, P.stand],
          [3, P.thumbs],
          [4, P.thumbs],
        ],
        T,
      );
      figure(ctx, p, W / 2, g, { t, look: me, mood: T < 2 ? 'sad' : 'smile' });
    },
  },

  // ─── Мета ───
  /** Тренер со свистком — на экране правил. */
  coach: {
    dur: 4,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      const T = t % 4;
      const rep = 0.75;
      const reps = 4;
      ground(ctx, W, g);
      const coachLook = look({ color: '#f5f3fa', hat: 'cap', face: 'fierce' });
      const i = Math.floor(T / rep);
      const phase = (T % rep) / rep;
      const drilling = i < reps;
      const blowing = drilling && phase < 0.3;
      const k = figure(ctx, drilling ? (blowing ? P.whistle : P.clip) : P.thumbs, W * 0.24, g, {
        t,
        look: coachLook,
      });
      const whistle: [number, number] = blowing
        ? [k.head[0] + 10, k.head[1] + 3]
        : [k.sh[0] + 5, k.sh[1] + 10];
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(k.sh[0] - 3, k.sh[1] + 2);
      ctx.lineTo(whistle[0], whistle[1]);
      ctx.stroke();
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(whistle[0], whistle[1] - 2.5, 8, 5);
      if (blowing) {
        ctx.lineWidth = 2;
        for (let j = 0; j < 3; j++) {
          ctx.beginPath();
          ctx.arc(whistle[0] + 10, whistle[1], 5 + j * 6 + phase * 12, -0.6, 0.6);
          ctx.stroke();
        }
      }
      if (drilling && !blowing) {
        const [hx, hy] = k.ra[1];
        ctx.fillStyle = '#8b6bff';
        ctx.fillRect(hx - 2, hy - 16, 20, 24);
        text(ctx, '%', hx + 8, hy - 4, 12, '#f5f3fa');
      }
      const player = drilling
        ? keys(
            [
              [0, P.stand],
              [0.35, P.squat],
              [0.75, P.stand],
            ],
            phase * rep,
          )
        : keys(
            [
              [0, P.stand],
              [0.25, P.jump],
              [0.55, P.armsUp],
            ],
            T - reps * rep,
          );
      figure(ctx, player, W * 0.7, g, { t, f: -1, look: me, mood: drilling ? 'fierce' : 'wow' });
      text(
        ctx,
        drilling ? `${Math.min(reps, i + 1)} / ${reps}` : 'Класс!',
        W * 0.88,
        H * 0.3,
        16,
        drilling ? '#f5f3fa' : '#ffd24a',
      );
    },
  },

  /** Кружится в обновке — примерка в гардеробе. */
  shopTry: {
    dur: 2,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      const T = Math.min(t, 2);
      ground(ctx, W, g);
      const f = T < 0.9 ? Math.cos(ease(T / 0.9) * Math.PI * 2) : 1;
      ctx.save();
      ctx.translate(W / 2, 0);
      ctx.scale(Math.max(0.12, Math.abs(f)), 1);
      ctx.translate(-W / 2, 0);
      const p = keys(
        [
          [0, P.stand],
          [0.2, P.armsUp],
          [0.75, P.armsUp],
          [1.3, P.stand],
          [2, P.stand],
        ],
        T,
      );
      figure(ctx, p, W / 2, g, { t, f: f >= 0 ? 1 : -1, look: me });
      ctx.restore();
      if (T > 0.8 && T < 1.6) {
        for (let i = 0; i < 5; i++) {
          sparkle(
            ctx,
            W / 2 + Math.cos(i * 1.3) * 50,
            g - 70 + Math.sin(i * 1.9) * 40,
            5,
            1 - (T - 0.8) / 0.8,
          );
        }
      }
    },
  },

  /** Пришёл подарок: подходит вплотную и открывает коробку руками. */
  gift: {
    dur: 3.6,
    draw(ctx, W, H, t, { me }) {
      const g = H * 0.86;
      const T = Math.min(t, 3.6);
      const s = 1.5;
      const sx = W * 0.34;
      ground(ctx, W, g);
      const hand = skeleton(P.openBox, sx, g, s, 1).ra[1];
      const bh = Math.max(20, Math.min(40, g - hand[1] + 3));
      const bx = hand[0] + 12;
      const by = lerp(-10, g, ease(clamp01(T / 0.6)));
      const lift = clamp01((T - 1.35) / 0.4);
      const p = keys(
        [
          [0, P.stand],
          [0.9, P.stand],
          [1.25, P.openBox],
          [1.35, P.openBox],
          [1.75, P.liftLid],
          [2.1, P.armsUp],
          [3.6, P.armsUp],
        ],
        T,
      );
      box(ctx, bx, by, 34, bh, lift * 1.9);
      figure(ctx, p, sx, g, { t, look: me, mood: T > 1.4 ? 'wow' : undefined });
      if (T > 1.6) {
        const k = clamp01((T - 1.6) / 0.5);
        text(ctx, '💎', bx, by - bh - 14 - k * 34, 24, '#fff', { alpha: k });
        for (let i = 0; i < 4; i++) {
          sparkle(ctx, bx + Math.cos(i * 1.6) * 26, by - bh - 40 + Math.sin(i * 1.6) * 20, 4, k);
        }
      }
    },
  },

  /** Рейтинг растёт: взбирается по ступенькам. */
  ratingUp: {
    dur: 3,
    draw(ctx, W, H, t, { me, delta }) {
      const T = t % 3;
      const steps = 4;
      const stepW = 50;
      const stepH = 13;
      const base = H * 0.94;
      const x0 = W * 0.12;
      const s = 0.95;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (let i = 0; i < steps; i++) {
        ctx.fillRect(x0 + i * stepW, base - (i + 1) * stepH, stepW, (i + 1) * stepH);
      }
      const p = ease(clamp01(T / 2.4));
      const q = p * (steps - 1);
      const fx = x0 + 25 + q * stepW;
      const fg = base - (1 + q) * stepH - Math.sin((q % 1) * Math.PI) * 4;
      const pose =
        T < 2.4
          ? keys(
              [
                [0, P.climb1],
                [0.33, P.climb2],
                [0.66, P.climb1],
              ],
              T % 0.66,
            )
          : P.armsUp;
      figure(ctx, pose, fx, fg, { t, s, look: me });
      if (delta) {
        text(
          ctx,
          `${delta > 0 ? '+' : ''}${delta}`,
          Math.min(fx + 44, W - 24),
          fg - 70,
          16,
          '#ffd24a',
          {
            alpha: 0.4 + p * 0.6,
          },
        );
      }
    },
  },
} satisfies Record<string, Scene>;

// ─── Фаталити ────────────────────────────────────────────────────────────────

/** Добивания за ⚡: после победы, без жестокости — соперника «выводят из игры» математикой. */
export const FATALITIES = {
  sqrt: {
    dur: 4,
    wide: true,
    draw(ctx, W, H, t, cast) {
      const g = H * 0.88;
      const T = Math.min(t, 4);
      const xB = W * 0.66;
      ground(ctx, W, g);
      figure(ctx, winnerPose(T, P.point), W * 0.3, g, { t, gloves: true, s: 1.3, look: cast.me });
      const drop = ease(clamp01((T - 0.4) / 0.4));
      const shrink = lerp(1, 0.32, ease(clamp01((T - 0.9) / 0.8)));
      rivalAt(ctx, cast, P.hit, xB, g, { t, scale: shrink, mood: 'wow' });
      const top = lerp(-120, g - 118, drop);
      ctx.save();
      ctx.strokeStyle = '#ffd24a';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = '#ffd24a';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(xB - 62, top + 70);
      ctx.lineTo(xB - 50, top + 62);
      ctx.lineTo(xB - 34, top + 112);
      ctx.lineTo(xB - 16, top);
      ctx.lineTo(xB + 56, top);
      ctx.stroke();
      ctx.restore();
      if (drop >= 1 && T < 1.1) burst(ctx, xB - 34, g - 6, 20, '#ffd23f', 1 - (T - 0.8) / 0.3);
    },
  },

  ice: {
    dur: 4,
    wide: true,
    draw(ctx, W, H, t, cast) {
      const g = H * 0.88;
      const T = Math.min(t, 4);
      const xB = W * 0.66;
      ground(ctx, W, g);
      figure(ctx, winnerPose(T, P.stretchA), W * 0.3, g, {
        t,
        gloves: true,
        s: 1.3,
        look: cast.me,
      });
      const snow = clamp01(T / 0.4) * clamp01((3.8 - T) / 0.3);
      ctx.save();
      ctx.fillStyle = '#f5f3fa';
      for (let i = 0; i < 40; i++) {
        const y = (t * (30 + rnd(i) * 30) + rnd(i + 1) * H) % H;
        const x = xB - 70 + rnd(i + 2) * 140 + osc(t + i, 2, 4);
        ctx.globalAlpha = snow * 0.8;
        ctx.beginPath();
        ctx.arc(x, y, 1.2 + rnd(i + 3) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const freeze = ease(clamp01((T - 1.2) / 0.6));
      const shiver = T > 0.4 && T < 1.4 ? osc(t, 0.06, 2) : 0;
      rivalAt(ctx, cast, freeze > 0 ? P.stand : P.hit, xB, g, { t, dx: shiver, mood: 'wow' });
      if (freeze > 0) {
        ctx.save();
        ctx.globalAlpha = freeze;
        ctx.fillStyle = 'rgba(79,216,255,0.28)';
        ctx.strokeStyle = 'rgba(191,240,255,0.9)';
        ctx.lineWidth = 2;
        roundRect(ctx, xB - 42, g - 130, 84, 130, 10);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    },
  },

  gift: {
    dur: 4,
    wide: true,
    draw(ctx, W, H, t, cast) {
      const g = H * 0.88;
      const T = Math.min(t, 4);
      const xB = W * 0.66;
      const s = 1.3;
      ground(ctx, W, g);
      const clap = keys(
        [
          [0, P.clapA],
          [0.2, P.clapB],
          [0.4, P.clapA],
        ],
        T % 0.4,
      );
      figure(ctx, winnerPose(T, clap), W * 0.28, g, { t, s, look: cast.me });
      const k = skeleton(P.stand, xB, g, s, -1);
      const cx = (k.head[0] + k.hip[0]) / 2;
      const bw = 96;
      const bh = 132;
      const fall = clamp01((T - 0.5) / 0.45);
      const by = lerp(-bh - 20, g - bh, fall * fall);
      const landed = fall >= 1;
      if (!landed) {
        figure(ctx, withPose(P.stand, { head: -18 }), xB, g, {
          t,
          f: -1,
          look: cast.rival,
          gloves: true,
          s,
          mood: 'wow',
        });
      }
      const squash = landed && T < 1.15 ? 1 - Math.sin(((T - 0.95) / 0.2) * Math.PI) * 0.06 : 1;
      ctx.save();
      ctx.translate(cx, g);
      ctx.scale(1 / squash, squash);
      ctx.translate(-cx, -g);
      ctx.fillStyle = '#8b6bff';
      ctx.fillRect(cx - bw / 2, by, bw, bh);
      ctx.fillStyle = '#ff5c7a';
      ctx.fillRect(cx - 6, by, 12, bh);
      ctx.restore();
      if (landed && T < 1.3) {
        ctx.fillStyle = `rgba(155,147,178,${(0.5 * (1.3 - T)) / 0.35})`;
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(cx + d * (bw / 2 + 8 + (T - 0.95) * 30), g - 5, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (T > 1.2) {
        const lid = ease(clamp01((T - 1.2) / 0.3));
        const ly = g - bh - 12 - (1 - lid) * 40;
        ctx.fillStyle = '#9d80ff';
        ctx.fillRect(cx - bw / 2 - 5, ly, bw + 10, 14);
        ctx.fillStyle = '#ff5c7a';
        ctx.fillRect(cx - 6, ly, 12, 14);
      }
      if (T > 1.6) {
        const bow = ease(clamp01((T - 1.6) / 0.3));
        const y = g - bh - 14;
        ctx.fillStyle = '#ff5c7a';
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + d * 14 * bow, y - 8 * bow, 14 * bow, 9 * bow, d * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(cx, y - 4, 6 * bow, 0, Math.PI * 2);
        ctx.fill();
        if (T < 2.7) {
          for (let i = 0; i < 5; i++) {
            sparkle(
              ctx,
              cx + Math.cos(i * 1.3) * 62,
              y + 20 + Math.sin(i * 1.7) * 50,
              5,
              1 - (T - 1.6),
            );
          }
        }
      }
    },
  },

  bolt: {
    dur: 4.6,
    wide: true,
    draw(ctx, W, H, t, cast) {
      const g = H * 0.88;
      const T = Math.min(t, 4.6);
      const s = 1.3;
      const xA = W * 0.24;
      const xB = W * 0.72;
      ground(ctx, W, g);
      // 1. Пишет формулу в воздухе; 2. она сжимается в шар энергии; 3. шар летит в соперника.
      const a = keys(
        [
          [0, P.guard],
          [0.3, P.point],
          [1.5, P.point],
          [1.75, P.jab],
          [2.2, P.jab],
          [2.8, P.armsUp],
          [4.6, P.armsUp],
        ],
        T,
      );
      figure(ctx, a, xA, g, { t, s, look: cast.me });
      const formula = 'E = mc²';
      const fx = W * 0.4;
      const fy = H * 0.2;
      if (T < 1.55) {
        const shown = Math.ceil(clamp01((T - 0.3) / 0.9) * formula.length);
        const squeeze = 1 - ease(clamp01((T - 1.25) / 0.3));
        ctx.save();
        ctx.shadowColor = '#ffd23f';
        ctx.shadowBlur = 14;
        text(ctx, formula.slice(0, shown), fx, fy, 24 * squeeze + 2, '#ffd23f', { stroke: 5 });
        ctx.restore();
      }
      const kB0 = skeleton(P.stand, xB, g, s, -1);
      const target: [number, number] = [(kB0.sh[0] + kB0.hip[0]) / 2, (kB0.sh[1] + kB0.hip[1]) / 2];
      const fly = clamp01((T - 1.55) / 0.45);
      if (T > 1.25 && T < 2.0) {
        const bx = lerp(fx, target[0], ease(fly));
        const by = lerp(fy, target[1], ease(fly)) - Math.sin(fly * Math.PI) * 20;
        const r = 6 + clamp01((T - 1.25) / 0.3) * 8;
        const glow = ctx.createRadialGradient(bx, by, 1, bx, by, r * 2.2);
        glow.addColorStop(0, '#fffbd1');
        glow.addColorStop(0.4, '#ffd23f');
        glow.addColorStop(1, 'rgba(255,210,63,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(bx, by, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, 'E', bx, by + 1, 10, '#0d0b14');
      }
      // 4. Удар током: мерцание и искры; 5. волосы дыбом и дымок.
      const zap = T > 2.0 && T < 2.9;
      const flicker = zap && Math.floor(t / 0.07) % 2 === 0;
      const lookB = flicker ? look({ color: '#fffbd1', lines: 'neon' }) : cast.rival;
      const kB = figure(
        ctx,
        T < 2.0 ? withPose(P.stand, { head: -6 }) : zap ? P.armsUp : P.stand,
        xB + (zap ? osc(t, 0.05, 2) : 0),
        g,
        {
          t,
          f: -1,
          look: lookB,
          gloves: true,
          s,
          mood: T < 2 ? 'wow' : 'ko',
        },
      );
      if (zap) {
        ctx.save();
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#ffd23f';
        ctx.shadowBlur = 8;
        for (let i = 0; i < 5; i++) {
          const a0 = rnd(i + Math.floor(t / 0.07)) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(target[0] + Math.cos(a0) * 30, target[1] + Math.sin(a0) * 42);
          ctx.lineTo(target[0] + Math.cos(a0 + 0.2) * 40, target[1] + Math.sin(a0 - 0.2) * 56);
          ctx.lineTo(target[0] + Math.cos(a0) * 52, target[1] + Math.sin(a0) * 73);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (T >= 2.9) {
        ctx.save();
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2.4;
        const r = BONES.head * s;
        for (let i = 0; i < 7; i++) {
          const an = Math.PI * (1.1 + i * 0.13);
          ctx.beginPath();
          ctx.moveTo(kB.head[0] + Math.cos(an) * r, kB.head[1] + Math.sin(an) * r);
          ctx.lineTo(kB.head[0] + Math.cos(an) * r * 1.7, kB.head[1] + Math.sin(an) * r * 1.7);
          ctx.stroke();
        }
        ctx.restore();
        for (let i = 0; i < 4; i++) {
          const ph = (t * 0.8 + i * 0.25) % 1;
          ctx.fillStyle = `rgba(155,147,178,${0.5 * (1 - ph)})`;
          ctx.beginPath();
          ctx.arc(
            kB.head[0] + osc(t + i, 1, 6),
            kB.head[1] - 22 - ph * 36,
            5 + ph * 7,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    },
  },

  loop: {
    dur: 4.4,
    wide: true,
    draw(ctx, W, H, t, cast) {
      const g = H * 0.88;
      const T = Math.min(t, 4.4);
      const cx = W * 0.66;
      const cy = g - 78;
      const A = 70;
      ground(ctx, W, g);
      figure(ctx, winnerPose(T, P.point), W * 0.26, g, { t, gloves: true, s: 1.3, look: cast.me });
      // Лемниската: x = A·cos u / (1 + sin²u), y = A·sin u·cos u / (1 + sin²u).
      const lem = (u: number): [number, number] => {
        const d = 1 + Math.sin(u) ** 2;
        return [cx + (A * Math.cos(u)) / d, cy + (A * Math.sin(u) * Math.cos(u)) / d];
      };
      const drawIn = ease(clamp01((T - 0.3) / 0.5));
      const fade = 1 - ease(clamp01((T - 3.0) / 0.5));
      if (drawIn > 0 && fade > 0) {
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#8b6bff';
        ctx.lineWidth = 6;
        ctx.shadowColor = '#8b6bff';
        ctx.shadowBlur = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 80 * drawIn; i++) {
          const p = lem((i / 80) * Math.PI * 2);
          if (i) ctx.lineTo(p[0], p[1]);
          else ctx.moveTo(p[0], p[1]);
        }
        ctx.stroke();
        ctx.restore();
      }
      const ride = clamp01((T - 0.9) / 1.9);
      const rival = { t, f: -1, look: cast.rival, gloves: true, s: 1.3 };
      if (T < 0.9) figure(ctx, P.stand, cx, g, { ...rival, mood: 'wow' });
      else if (ride < 1) {
        const [px, py] = lem(-Math.PI / 2 + ease(ride) * Math.PI * 3);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ride * Math.PI * 6);
        ctx.scale(0.55, 0.55);
        ctx.translate(-px, -py);
        figure(ctx, P.tuck, px, py + 40, { ...rival, mood: 'wow' });
        ctx.restore();
      } else {
        const land = ease(clamp01((T - 2.8) / 0.3));
        const k = figure(ctx, land < 1 ? P.crouch : P.stand, cx, g, { ...rival, mood: 'ko' });
        for (let i = 0; i < 3; i++) {
          const an = t * 4 + (i * Math.PI * 2) / 3;
          star(
            ctx,
            k.head[0] + Math.cos(an) * 16,
            k.head[1] - 18 + Math.sin(an) * 4,
            4,
            '#ffd23f',
            t * 3,
          );
        }
      }
    },
  },

  void: {
    dur: 4.4,
    wide: true,
    draw(ctx, W, H, t, cast) {
      const g = H * 0.88;
      const T = Math.min(t, 4.4);
      const xB = W * 0.66;
      const hy = g - 70;
      ground(ctx, W, g);
      figure(ctx, winnerPose(T, P.shrug), W * 0.3, g, { t, gloves: true, s: 1.3, look: cast.me });
      const open = ease(clamp01((T - 0.3) / 0.5)) * (1 - ease(clamp01((T - 3.3) / 0.4)));
      if (open > 0) {
        const r = 46 * open;
        const grad = ctx.createRadialGradient(xB, hy, 2, xB, hy, r);
        grad.addColorStop(0, '#000');
        grad.addColorStop(0.7, '#130d24');
        grad.addColorStop(1, 'rgba(139,107,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(xB, hy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(xB, hy);
        ctx.rotate(t * 3);
        ctx.strokeStyle = '#8b6bff';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, r * (0.55 + i * 0.18), i * 2, i * 2 + 2.2);
          ctx.stroke();
        }
        ctx.restore();
        text(ctx, '÷0', xB, hy + 1, 16 * open, '#f5f3fa', { alpha: open });
      }
      const pull = ease(clamp01((T - 0.9) / 1.4));
      if (pull < 1) {
        rivalAt(ctx, cast, P.hit, xB, g, {
          t,
          rot: pull * 9,
          scale: 1 - pull,
          pivotUp: 55,
          dy: -pull * (g - 55 - hy),
          mood: 'wow',
        });
      }
      if (T > 2.5 && T < 3.6) {
        const k2 = (T - 2.5) / 1.1;
        for (let i = 0; i < 24; i++) {
          const a = rnd(i) * Math.PI * 2;
          const d = k2 * (30 + rnd(i + 1) * 60);
          ctx.save();
          ctx.globalAlpha = 1 - k2;
          ctx.fillStyle = ['#ffd24a', '#ff5c7a', '#4fd8ff', '#c8f53c'][i % 4]!;
          ctx.translate(xB + Math.cos(a) * d, hy + Math.sin(a) * d);
          ctx.rotate(t * 4 + i);
          ctx.fillRect(-3, -1.5, 6, 3);
          ctx.restore();
        }
      }
    },
  },
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof SCENES;
export type FatalityName = keyof typeof FATALITIES;

export const fatalityScene = (name: string): Scene | null =>
  (FATALITIES as Record<string, Scene>)[name] ?? null;

/** Сцены загрузки — вместо спиннера, каждый раз случайная. */
export const LOADING_SCENES: SceneName[] = ['runLoop', 'juggle', 'pushBar', 'hangBar'];
