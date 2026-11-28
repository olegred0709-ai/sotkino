<script lang="ts">
  import { onMount } from 'svelte';
  import type { Cast, Scene } from './scenes';
  import { onTick } from './ticker';

  /**
   * Холст со сценой. Сцена рисуется в своих координатах — 300×190, широкая 420×184, как карточки
   * галереи — и целиком вписывается в холст: по меньшей стороне, по центру. Новая сцена
   * начинается с нуля. `once` — сыграть один раз и вызвать `onend`; иначе сцена крутится по кругу.
   */
  let {
    scene,
    cast,
    once = false,
    onend,
    height = 180,
    label = '',
  }: {
    scene: Scene;
    cast: Cast;
    once?: boolean;
    onend?: () => void;
    height?: number;
    label?: string;
  } = $props();

  let canvas: HTMLCanvasElement;
  let t = 0;
  /** Сколько сцена идёт на самом деле — по нему «once» кончается и при отключённой анимации. */
  let elapsed = 0;
  let width = 0;
  let visible = true;
  let ended = false;
  let current: Scene | null = null;
  /**
   * Застывший кадр (сцена доиграла или анимация отключена) перерисовывается, только когда
   * что-то поменялось: иначе холст впустую гонял бы видеокарту 60 раз в секунду.
   */
  let dirty = true;
  $effect(() => {
    void [scene, cast, height];
    dirty = true;
  });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function paint(): void {
    if (!width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(width * dpr);
    const h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const baseW = scene.wide ? 420 : 300;
    const baseH = scene.wide ? 184 : 190;
    const k = Math.min(width / baseW, height / baseH);
    ctx.save();
    ctx.translate((width - baseW * k) / 2, 0);
    ctx.scale(k, k);
    try {
      scene.draw(ctx, baseW, height / k, t, cast);
    } catch (error) {
      console.error('stickman', error);
    }
    ctx.restore();
  }

  onMount(() => {
    const resize = new ResizeObserver(([entry]) => {
      width = entry?.contentRect.width ?? 0;
      dirty = true;
      paint();
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? true));
    seen.observe(canvas);
    const stop = onTick((dt) => {
      if (scene !== current) {
        current = scene;
        // Начинаем с середины сцены: первый кадр уже содержательный, а не пустой.
        t = reduced ? scene.dur * 0.6 : scene.dur * 0.4;
        elapsed = 0;
        ended = false;
        dirty = true;
      }
      if (!visible) return;
      if (!ended) {
        elapsed += dt;
        if (!reduced) t += dt;
      }
      if (once && !ended && elapsed >= scene.dur) {
        if (!reduced) t = scene.dur;
        ended = true;
        dirty = true;
        onend?.();
      }
      if ((ended || reduced) && !dirty) return;
      dirty = false;
      paint();
    });
    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
    };
  });
</script>

<canvas
  bind:this={canvas}
  style:height="{height}px"
  role={label ? 'img' : 'presentation'}
  aria-label={label || undefined}
></canvas>

<style>
  canvas {
    display: block;
    width: 100%;
  }
</style>
