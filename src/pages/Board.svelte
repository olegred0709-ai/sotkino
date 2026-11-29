<script lang="ts">
  import { onMount } from 'svelte';
  import { boards, boardCount, type Point } from '../lib/board.svelte';
  import { bankTasks } from '../lib/exam';
  import { taskById } from '../lib/learning/tasks';
  import { href, navigate } from '../lib/router.svelte';

  let { board }: { board?: number } = $props();

  let stage = $state<HTMLDivElement>();
  let tool = $state<'pen' | 'eraser' | 'pan'>('pen');
  let color = $state('#171717');
  let width = $state(3);

  // локальная копия вида — чтобы панорамирование было плавным
  let view = $state({ ...boards.current.view });
  let panning = $state(false);
  let drawing = $state(false);
  let dragCard = $state<{ id: string; dx: number; dy: number } | null>(null);
  let pointer = { x: 0, y: 0 };

  const toWorld = (clientX: number, clientY: number): Point => {
    const rect = stage!.getBoundingClientRect();
    return [(clientX - rect.left - view.x) / view.k, (clientY - rect.top - view.y) / view.k];
  };

  function syncView(): void {
    boards.setView(view.x, view.y, view.k);
  }

  function zoomAt(factor: number, cx?: number, cy?: number): void {
    const rect = stage!.getBoundingClientRect();
    const px = cx ?? rect.width / 2;
    const py = cy ?? rect.height / 2;
    const k = Math.min(4, Math.max(0.25, view.k * factor));
    const wx = (px - view.x) / view.k;
    const wy = (py - view.y) / view.k;
    view = { k, x: px - wx * k, y: py - wy * k };
    syncView();
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault();
    const rect = stage!.getBoundingClientRect();
    zoomAt(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX - rect.left, event.clientY - rect.top);
  }

  function down(event: PointerEvent): void {
    if (!stage) return;
    const pan = tool === 'pan' || event.button === 1 || event.altKey || event.shiftKey;
    try {
      stage.setPointerCapture(event.pointerId);
    } catch {
      /* синтетические события могут не иметь pointerId */
    }
    if (pan) {
      panning = true;
      pointer = { x: event.clientX, y: event.clientY };
      return;
    }

    const [x, y] = toWorld(event.clientX, event.clientY);
    if (tool === 'eraser') {
      drawing = true;
      boards.eraseAt(x, y, 14 / view.k);
      return;
    }

    drawing = true;
    boards.addStroke({ tool: 'pen', color, width, points: [[x, y]] });
  }

  function move(event: PointerEvent): void {
    if (panning) {
      view = {
        ...view,
        x: view.x + (event.clientX - pointer.x),
        y: view.y + (event.clientY - pointer.y),
      };
      pointer = { x: event.clientX, y: event.clientY };
      return;
    }

    if (dragCard) {
      const [x, y] = toWorld(event.clientX, event.clientY);
      boards.moveCard(dragCard.id, x - dragCard.dx, y - dragCard.dy);
      return;
    }

    if (!drawing) return;
    const [x, y] = toWorld(event.clientX, event.clientY);
    if (tool === 'eraser') {
      boards.eraseAt(x, y, 14 / view.k);
      return;
    }
    const stroke = boards.current.strokes.at(-1);
    stroke?.points.push([x, y]);
  }

  function up(): void {
    if (panning) syncView();
    panning = false;
    drawing = false;
    dragCard = null;
  }

  function startCardDrag(event: PointerEvent, id: string, x: number, y: number): void {
    event.stopPropagation();
    const [wx, wy] = toWorld(event.clientX, event.clientY);
    dragCard = { id, dx: wx - x, dy: wy - y };
    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      /* noop */
    }
  }

  function resetView(): void {
    view = { x: 0, y: 0, k: 1 };
    syncView();
  }

  function switchBoard(index: number): void {
    boards.select(index);
    view = { ...boards.current.view };
    navigate(index === 0 ? '/board' : `/board/${index + 1}`);
  }

  onMount(() => {
    view = { ...boards.current.view };
  });

  $effect(() => {
    if (board !== undefined && board !== boards.active) {
      boards.select(board);
      view = { ...boards.current.view };
    }
  });

  const gridSize = $derived(40 * view.k);
  const cards = $derived(boards.current.cards);
  const strokes = $derived(boards.current.strokes);
</script>

<svelte:head>
  <title>Доска — Соткино</title>
</svelte:head>

<div class="workspace">
  <div
    class="stage"
    bind:this={stage}
    role="application"
    aria-label="Бесконечная доска: рисование и задачи"
    class:panning
    class:erasing={tool === 'eraser'}
    style:background-size="{gridSize}px {gridSize}px, {gridSize}px {gridSize}px, {gridSize * 5}px {gridSize * 5}px, {gridSize * 5}px {gridSize * 5}px"
    style:background-position="{view.x}px {view.y}px, {view.x}px {view.y}px, {view.x}px {view.y}px, {view.x}px {view.y}px"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onwheel={onWheel}
  >
    <svg class="ink" aria-hidden="true">
      <g transform="translate({view.x} {view.y}) scale({view.k})">
        {#each strokes as stroke, i (i)}
          <polyline
            points={stroke.points.map(([x, y]) => `${x},${y}`).join(' ')}
            fill="none"
            stroke={stroke.color}
            stroke-width={stroke.width}
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        {/each}
      </g>
    </svg>

    <div class="world" style:transform="translate({view.x}px, {view.y}px) scale({view.k})">
      {#each cards as card (card.id)}
        {@const task = taskById(card.taskId)}
        {@const entry = task ? bankTasks(task.subject).find((row) => row.task.id === task.id) : undefined}
        {#if task}
          <div class="card" style:left="{card.x}px" style:top="{card.y}px">
            <button
              type="button"
              class="card-head"
              onpointerdown={(event) => startCardDrag(event, card.id, card.x, card.y)}
            >
              <span class="card-code">{entry?.code ?? '—'}</span>
              <span class="card-topic">{task.topic}</span>
              <span
                class="card-close"
                role="button"
                tabindex="0"
                aria-label="Убрать с доски"
                onclick={(event) => {
                  event.stopPropagation();
                  boards.removeCard(card.id);
                }}
                onkeydown={(event) => {
                  if (event.key === 'Enter') boards.removeCard(card.id);
                }}>×</span
              >
            </button>
            <p class="card-question">{task.question}</p>
            <div class="card-foot">
              <a href={href(`/bank/${task.subject}/${entry?.no ?? 1}`)}>в банк →</a>
              <details>
                <summary>ответ</summary>
                <p>{task.options[task.answer]}</p>
              </details>
            </div>
          </div>
        {/if}
      {/each}
    </div>
  </div>

  <div class="tools">
    <button type="button" class:active={tool === 'pen'} onclick={() => (tool = 'pen')} title="Ручка">✎</button>
    <button type="button" class:active={tool === 'eraser'} onclick={() => (tool = 'eraser')} title="Ластик">⌫</button>
    <button type="button" class:active={tool === 'pan'} onclick={() => (tool = 'pan')} title="Перемещение">✥</button>
    <span class="sep"></span>
    <button type="button" class="swatch" style:--c="#171717" class:active={color === '#171717'} onclick={() => (color = '#171717')} title="Графит"></button>
    <button type="button" class="swatch orange" style:--c="var(--sn-orange)" class:active={color !== '#171717'} onclick={() => (color = 'var(--sn-orange)')} title="Оранжевый"></button>
    <span class="sep"></span>
    <button type="button" onclick={() => boards.undo()} title="Отменить">↶</button>
    <button type="button" onclick={() => boards.clear()} title="Очистить">✕</button>
  </div>

  <div class="boards">
    {#each Array.from({ length: boardCount }, (_, i) => i) as index (index)}
      <button type="button" class:active={index === boards.active} onclick={() => switchBoard(index)}>
        {index + 1}
      </button>
    {/each}
    <input
      class="name"
      value={boards.current.name}
      aria-label="Название доски"
      onchange={(event) => boards.rename(boards.active, event.currentTarget.value)}
    />
  </div>

  <div class="zoom">
    <button type="button" onclick={() => zoomAt(1.15)}>+</button>
    <button type="button" onclick={() => zoomAt(1 / 1.15)}>−</button>
    <button type="button" class="fit" onclick={resetView}>сброс</button>
  </div>

  <p class="hint">Рисуйте ручкой, двигайте холст инструментом «✥» или с Shift. Задачи попадают сюда кнопкой «На доску».</p>
</div>

<style>
  .workspace {
    position: fixed;
    inset: var(--sn-header) 0 0;
    overflow: hidden;
    background: var(--sn-paper);
  }

  .stage {
    position: absolute;
    inset: 0;
    cursor: crosshair;
    touch-action: none;
    background-image:
      linear-gradient(to right, rgba(23, 23, 23, 0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(23, 23, 23, 0.05) 1px, transparent 1px),
      linear-gradient(to right, rgba(23, 23, 23, 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(23, 23, 23, 0.08) 1px, transparent 1px);
  }

  .stage.panning {
    cursor: grab;
  }

  .stage.erasing {
    cursor: cell;
  }

  .ink {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .world {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 0 0;
    pointer-events: none;
  }

  .card {
    position: absolute;
    width: 320px;
    border: 1px solid var(--sn-grid-strong);
    background: var(--sn-white);
    pointer-events: auto;
    box-shadow: 0 6px 18px rgba(23, 23, 23, 0.06);
  }

  .card-head {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    cursor: grab;
    text-align: left;
  }

  .card-code {
    padding: 2px 6px;
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-family: var(--sn-mono);
    font-size: 10px;
  }

  .card-topic {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
    font-weight: 600;
  }

  .card-close {
    flex: none;
    padding: 0 4px;
    font-size: 16px;
    color: var(--sn-dim);
    cursor: pointer;
  }

  .card-close:hover {
    color: var(--sn-orange-ink);
  }

  .card-question {
    padding: 10px 12px;
    font-size: 13px;
    line-height: 1.45;
  }

  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 12px;
    border-top: 1px dashed var(--sn-grid);
    font-size: 11px;
  }

  .card-foot a {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .card-foot details summary {
    cursor: pointer;
    list-style: none;
    color: var(--sn-dim);
  }

  .card-foot details p {
    margin-top: 4px;
    font-weight: 600;
    font-size: 12px;
  }

  .tools,
  .boards,
  .zoom {
    position: absolute;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    box-shadow: 0 6px 18px rgba(23, 23, 23, 0.05);
  }

  .tools {
    top: 16px;
    left: 16px;
  }

  .boards {
    top: 16px;
    right: 16px;
  }

  .zoom {
    right: 16px;
    bottom: 16px;
  }

  .tools button,
  .boards button,
  .zoom button {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 0;
    background: none;
    font-size: 14px;
    color: var(--sn-ink);
    cursor: pointer;
  }

  .tools button:hover,
  .boards button:hover,
  .zoom button:hover {
    background: var(--sn-paper-2);
  }

  .tools button.active,
  .boards button.active {
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .sep {
    width: 1px;
    height: 22px;
    margin: 0 2px;
    background: var(--sn-grid);
  }

  .swatch {
    border: 1px solid var(--sn-grid-strong) !important;
    border-radius: 50%;
    background: var(--c) !important;
    width: 22px !important;
    height: 22px !important;
  }

  .swatch.active {
    outline: 2px solid var(--sn-ink);
    outline-offset: 2px;
  }

  .name {
    width: 130px;
    height: 32px;
    padding: 0 8px;
    border: 0;
    border-left: 1px solid var(--sn-grid);
    background: none;
    font-family: var(--sn-mono);
    font-size: 12px;
    color: var(--sn-ink);
  }

  .name:focus {
    outline: none;
    background: var(--sn-paper-2);
  }

  .zoom .fit {
    width: auto;
    padding: 0 8px;
    font-family: var(--sn-mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .hint {
    position: absolute;
    left: 16px;
    bottom: 16px;
    max-width: 46ch;
    font-family: var(--sn-mono);
    font-size: 10.5px;
    line-height: 1.5;
    letter-spacing: 0.03em;
    color: var(--sn-dim);
  }

  @media (max-width: 760px) {
    .tools {
      left: 8px;
      top: 8px;
    }

    .boards {
      right: 8px;
      top: 8px;
    }

    .zoom {
      right: 8px;
      bottom: 8px;
    }

    .hint {
      display: none;
    }

    .name {
      display: none;
    }
  }
</style>
