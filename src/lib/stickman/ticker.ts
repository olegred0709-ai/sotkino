/**
 * Один цикл кадров на все сцены со стикменами: сколько бы холстов ни было на экране, браузер
 * вызывает requestAnimationFrame один раз за кадр. Цикл стоит, когда подписчиков нет или
 * приложение свёрнуто.
 */

type Tick = (dt: number) => void;

const subscribers = new Set<Tick>();
let raf = 0;
let last = 0;

function frame(now: number): void {
  // Шаг ограничен: после паузы (вкладка в фоне, долгий кадр) анимация не прыгает вперёд.
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  for (const tick of subscribers) tick(dt);
  raf = subscribers.size && !document.hidden ? requestAnimationFrame(frame) : 0;
}

function start(): void {
  if (raf || !subscribers.size || document.hidden) return;
  last = 0;
  raf = requestAnimationFrame(frame);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    raf = 0;
  } else start();
});

export function onTick(tick: Tick): () => void {
  subscribers.add(tick);
  start();
  return () => {
    subscribers.delete(tick);
  };
}
