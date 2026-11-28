<script lang="ts">
  import { onMount } from 'svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import TaskWidget from '../lib/new/TaskWidget.svelte';
  import Character from '../lib/new/Character.svelte';
  import { TRAINER_TASKS, SUBJECTS } from '../lib/data';
  import { href } from '../lib/router.svelte';

  let active = $state(0);
  let solved = $state(2);
  let running = $state(true);
  let seconds = $state(240);
  let showPlan = $state(false);

  const task = $derived(TRAINER_TASKS[active] ?? TRAINER_TASKS[0]!);
  const subject = $derived(SUBJECTS[active] ?? SUBJECTS[0]!);
  const time = $derived(
    `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`,
  );

  onMount(() => {
    const id = setInterval(() => {
      if (running && seconds > 0) seconds -= 1;
    }, 1000);
    return () => clearInterval(id);
  });

  function next(): void {
    active = (active + 1) % TRAINER_TASKS.length;
    solved = Math.min(10, solved + 1);
    seconds = 240;
    running = true;
  }

  const plan = [
    { title: 'Логарифмы', state: 'done', meta: '8 / 8' },
    { title: 'Показательные уравнения', state: 'now', meta: '3 / 6' },
    { title: 'Тригонометрия', state: 'next', meta: '0 / 8' },
    { title: 'Производная', state: 'next', meta: '0 / 10' },
  ];
</script>

<svelte:head>
  <title>Тренажёр — Соткино</title>
  <meta name="description" content="Решайте реальные задания ЕГЭ с проверкой, подсказками и разбором." />
</svelte:head>

<div class="page">
  <section class="top">
    <div class="sn-container">
      <Crumbs items={[{ label: 'Главная', href: href('/') }, { label: 'Тренажёр' }]} />

      <div class="head">
        <h1>Тренажёр</h1>
        <p class="sub">В демо по одному заданию на предмет, с подсказкой и разбором.</p>
      </div>

      <div class="tabs" role="group" aria-label="Предмет">
        {#each SUBJECTS as s, i (s.id)}
          <button
            class="tab"
            class:active={active === i}
            aria-pressed={active === i}
            onclick={() => {
              active = i;
              seconds = 240;
              running = true;
            }}
          >
            {s.name}
          </button>
        {/each}
      </div>
    </div>
  </section>

  <section class="workspace">
    <div class="sn-container grid">
      <div class="main">
        <div class="bar">
          <div class="bar-left">
            <span class="tag">{task.exam}</span>
          </div>
          <div class="timer" class:low={seconds < 30}>
            <span class="sn-mono">осталось</span>
            <strong>{time}</strong>
            <button onclick={() => (running = !running)} aria-label={running ? 'Пауза' : 'Продолжить'}>
              <span class="t-icon" class:pause={running} aria-hidden="true"></span>
            </button>
          </div>
        </div>

        <div class="progress">
          <div class="between">
            <span class="sn-mono">прогресс тренировки</span>
            <span class="sn-mono accent">{solved} из 10</span>
          </div>
          <div class="track"><span style:width="{solved * 10}%"></span></div>
        </div>

        <div class="task-card">
          <TaskWidget {task} onnext={next} />
        </div>

        <div class="after">
          <div class="after-card">
            <span class="a-num sn-mono">01</span>
            <div><strong>Ошибся? Это нормально</strong><p>После разбора тренажёр предложит похожее задание, чтобы закрепить навык.</p></div>
          </div>
          <div class="after-card">
            <span class="a-num sn-mono">02</span>
            <div><strong>Быстрые клавиши</strong><p>1–4 — выбрать ответ, Enter — проверить, H — подсказка.</p></div>
          </div>
        </div>
      </div>

      <aside class="side">
        <div class="coach">
          <div class="coach-head">
            <span class="sn-mono">ваш проводник</span>
          </div>
          <div class="coach-art">
            <Character pose="think" height={134} animated={false} label="Персонаж Соткино задумался" />
          </div>
          <div class="bubble">
            <p>{task.hint.split('.')[0]}.</p>
          </div>
          <button class="coach-toggle" onclick={() => (showPlan = !showPlan)}>
            {showPlan ? '−' : '+'} {showPlan ? 'Свернуть план' : 'Показать план тренировки'}
          </button>
          {#if showPlan}
            <div class="mini-plan">
              {#each plan as p (p.title)}
                <div class="mp" class:done={p.state === 'done'} class:now={p.state === 'now'}>
                  <span>{p.state === 'done' ? '✓' : p.state === 'now' ? '→' : '·'}</span>
                  {p.title}
                </div>
              {/each}
            </div>
          {/if}
        </div>

        <div class="side-card">
          <div class="between">
            <h2>План тренировки</h2>
            <span class="sn-mono">3 / 6</span>
          </div>
          <div class="track thin"><span style:width="50%"></span></div>
          <div class="plan">
            {#each plan as p (p.title)}
              <div class="p-row" class:done={p.state === 'done'} class:now={p.state === 'now'}>
                <span>{p.state === 'done' ? '✓' : p.state === 'now' ? '→' : '·'}</span>
                <em>{p.title}</em>
                <span class="sn-mono">{p.meta}</span>
              </div>
            {/each}
          </div>
          <Button size="sm" variant="ghost" onclick={() => (location.hash = `#/theory/${subject.id}`)}>Повторить теорию</Button>
        </div>

        <div class="side-card">
          <h2>Ближайшие достижения</h2>
          <div class="ach"><span class="sn-mono">01</span><div><strong>Снайпер</strong><p>10 верных подряд · осталось 3</p></div></div>
          <div class="ach"><span class="sn-mono">02</span><div><strong>Неделя силы</strong><p>7 дней подряд · осталось 2</p></div></div>
        </div>

        <p class="note">Демо-режим: одно задание на предмет. В полной версии — 1 600+ заданий и сохранение прогресса.</p>
      </aside>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: 20px;
  }

  .top {
    padding: 28px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .head {
    margin-top: 20px;
  }

  h1 {
    font-size: clamp(36px, 5vw, 60px);
  }

  .sub {
    margin-top: 10px;
    font-size: var(--sn-text);
    color: var(--sn-muted);
  }

  .tabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 14px;
  }

  .tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 8px clamp(7px, 1.7vw, 14px);
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    color: var(--sn-muted);
    font-size: var(--sn-text);
    white-space: nowrap;
    cursor: pointer;
  }

  .tab:hover {
    color: var(--sn-ink);
  }

  .tab.active {
    color: var(--sn-ink);
    border-color: var(--sn-orange);
  }

  .workspace {
    padding: 24px 0 40px;
  }

  .grid {
    display: grid;
    grid-template-columns: 1fr 320px;
    gap: 22px;
    align-items: start;
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }

  .bar-left {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .tag {
    padding: 5px 9px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-muted);
  }

  .timer {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 8px;
    border: 1px solid var(--sn-grid);
  }

  .timer .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .timer strong {
    font-family: var(--sn-mono);
    font-size: var(--sn-text);
  }

  .timer.low strong {
    color: var(--sn-orange-ink);
  }

  .timer button {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid var(--sn-grid);
    background: transparent;
    font-size: var(--sn-small);
    cursor: pointer;
  }

  .t-icon {
    width: 0;
    height: 0;
    border-top: 4px solid transparent;
    border-bottom: 4px solid transparent;
    border-left: 6px solid var(--sn-ink);
  }

  .t-icon.pause {
    width: 8px;
    height: 9px;
    border: 0;
    border-left: 2px solid var(--sn-ink);
    border-right: 2px solid var(--sn-ink);
  }

  .progress {
    margin-bottom: 16px;
  }

  .between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .progress .between {
    margin-bottom: 6px;
  }

  .progress .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .accent {
    color: var(--sn-ink) !important;
  }

  .track {
    height: 3px;
    background: var(--sn-grid);
  }

  .track span {
    display: block;
    height: 100%;
    background: var(--sn-orange);
    transition: width 0.5s var(--sn-ease);
  }

  .track.thin {
    height: 2px;
    margin: 10px 0 12px;
  }

  .task-card {
    padding: clamp(20px, 3vw, 30px);
    border: 1px solid var(--sn-grid-strong);
    border-radius: var(--sn-radius);
    background: var(--sn-white);
  }

  .after {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 10px;
  }

  .after-card {
    display: flex;
    gap: 10px;
    padding: 13px;
    border: 1px solid var(--sn-grid);
  }

  .a-num {
    font-size: var(--sn-small);
    color: var(--sn-ink);
  }

  .after-card strong {
    display: block;
    margin-bottom: 3px;
    font-size: 11px;
  }

  .after-card p {
    font-size: 11px;
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .coach {
    padding: 14px;
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.4) 1px, transparent 1px) 0 0 / 100% 28px,
      var(--sn-paper);
  }

  .coach-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .coach-head .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .coach-art {
    height: 200px;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    overflow: hidden;
  }

  .coach-art :global(.sn-character) {
    height: 190px;
    width: auto;
  }

  .bubble {
    margin-top: 6px;
    padding: 10px 12px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .bubble p {
    font-size: 11px;
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .coach-toggle {
    width: 100%;
    margin-top: 8px;
    padding: 7px;
    border: 0;
    background: transparent;
    font-size: var(--sn-small);
    color: var(--sn-dim);
    cursor: pointer;
  }

  .coach-toggle:hover {
    color: var(--sn-ink);
  }

  .mini-plan {
    padding-top: 8px;
    border-top: 1px solid var(--sn-grid);
  }

  .mp {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 4px 0;
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .mp.done {
    color: var(--sn-dim);
    text-decoration: line-through;
  }

  .mp.now {
    color: var(--sn-ink);
  }

  .side-card {
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .side-card h2 {
    font-family: var(--sn-body);
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .side-card .between .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .plan {
    margin-bottom: 12px;
  }

  .p-row {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px 0;
    border-bottom: 1px dashed var(--sn-grid);
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .p-row:last-child {
    border-bottom: 0;
  }

  .p-row em {
    flex: 1;
    font-style: normal;
  }

  .p-row.done {
    color: var(--sn-dim);
    text-decoration: line-through;
  }

  .p-row.now {
    color: var(--sn-ink);
  }

  .p-row > span:first-child {
    color: var(--sn-orange-ink);
  }

  .p-row .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .ach {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .ach:last-child {
    border-bottom: 0;
    padding-bottom: 0;
  }

  .ach > span {
    font-size: var(--sn-small);
    color: var(--sn-ink);
  }

  .ach strong {
    display: block;
    font-size: var(--sn-small);
  }

  .ach p {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .note {
    padding: 10px;
    border: 1px dashed var(--sn-grid-strong);
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-dim);
  }

  @media (max-width: 1000px) {
    .grid {
      grid-template-columns: 1fr;
    }

    .side {
      position: static;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .coach {
      grid-row: span 2;
    }

    .note {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 760px) {
    .side {
      grid-template-columns: 1fr;
    }

    .coach {
      grid-row: auto;
    }

    .after {
      grid-template-columns: 1fr;
    }
  }
</style>
