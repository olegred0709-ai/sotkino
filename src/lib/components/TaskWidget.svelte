<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import type { TRAINER_TASKS } from '../data';

  type Task = (typeof TRAINER_TASKS)[number];

  let {
    task,
    compact = false,
    onnext,
  }: { task: Task; compact?: boolean; onnext?: () => void } = $props();

  let selected = $state<number | null>(null);
  let checked = $state(false);
  let hint = $state(false);
  let lastId = $state(0);

  $effect(() => {
    if (task.id !== lastId) {
      lastId = task.id;
      selected = null;
      checked = false;
      hint = false;
    }
  });

  const letters = ['A', 'B', 'C', 'D'];
  const correct = $derived(checked && selected === task.answer);
  const wrong = $derived(checked && selected !== task.answer);

  function check(): void {
    if (selected === null) return;
    checked = true;
  }

  function optionState(i: number): 'idle' | 'selected' | 'correct' | 'wrong' {
    if (!checked) return selected === i ? 'selected' : 'idle';
    if (i === task.answer) return 'correct';
    if (i === selected) return 'wrong';
    return 'idle';
  }

  function onKey(e: KeyboardEvent): void {
    if (checked || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }
    if (e.key >= '1' && e.key <= '4') {
      selected = Number(e.key) - 1;
      e.preventDefault();
      return;
    }
    if (e.key === 'Enter' && selected !== null) {
      check();
      e.preventDefault();
      return;
    }
    if (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'р') {
      hint = !hint;
      e.preventDefault();
    }
  }

  onMount(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<div class="task" class:compact>
  <div class="meta">
    <span class="pill pill-lime">№ {task.number.replace('Задание ', '')}</span>
    <span class="pill">{task.topic}</span>
    <span class="pill"><Icon name="chart" size={13} /> {task.difficulty}</span>
    <span class="pill time"><Icon name="clock" size={13} /> {task.minutes} мин</span>
  </div>

  <p class="question">{task.question}</p>

  <div class="options" role="radiogroup" aria-label="Варианты ответа">
    {#each task.options as option, i (option)}
      <button
        class="option {optionState(i)}"
        role="radio"
        aria-checked={selected === i}
        onclick={() => {
          if (!checked) selected = i;
        }}
      >
        <span class="letter">{letters[i]}</span>
        <span class="value">{option}</span>
        {#if checked && i === task.answer}
          <span class="state"><Icon name="check" size={15} /></span>
        {:else if checked && i === selected}
          <span class="state"><Icon name="close" size={15} /></span>
        {/if}
      </button>
    {/each}
  </div>

  {#if checked}
    <div class="banner" class:ok={correct} class:no={wrong}>
      <div class="banner-icon">
        <Icon name={correct ? 'check' : 'close'} size={16} />
      </div>
      <div>
        <strong>{correct ? 'Точно в цель!' : 'Почти, но нет'}</strong>
        <p class="small">
          {correct
            ? 'Ответ верный. Разбор ниже — чтобы закрепить.'
            : `Правильный ответ — ${task.options[task.answer]}. Смотри разбор спокойно, без паники.`}
        </p>
      </div>
    </div>

    <div class="solution">
      <p class="solution-title"><Icon name="book" size={15} /> Разбор</p>
      <ol>
        {#each task.solution as line, i (i)}
          <li><span>{i + 1}</span>{line}</li>
        {/each}
      </ol>
      <div class="formula">
        <span class="mono">{task.formula}</span>
      </div>
    </div>

    {#if onnext}
      <button class="btn next" onclick={onnext}>
        Следующая задача
        <Icon name="arrow" size={16} />
      </button>
    {/if}
  {:else}
    <div class="bottom">
      <button class="hint-btn" onclick={() => (hint = !hint)}>
        <Icon name="spark" size={15} />
        {hint ? 'Скрыть подсказку' : 'Подсказка'}
      </button>
      <button class="btn" disabled={selected === null} onclick={check}>
        Проверить
        <Icon name="check" size={16} />
      </button>
    </div>
    {#if hint}
      <p class="hint small">{task.hint}</p>
    {/if}
  {/if}
</div>

<style>
  .task {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }

  .meta .pill {
    padding: 5px 10px;
    font-size: 11px;
  }

  .time {
    margin-left: auto;
    color: var(--dim);
  }

  .question {
    white-space: pre-line;
    font-size: clamp(18px, 1.8vw, 22px);
    line-height: 1.45;
    font-weight: 500;
    letter-spacing: -0.01em;
  }

  .options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 11px;
    min-height: 56px;
    padding: 10px 14px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.025);
    text-align: left;
    transition: border-color 0.2s, background 0.2s, transform 0.2s;
  }

  .option:hover {
    border-color: var(--line-strong);
    background: rgba(255, 255, 255, 0.05);
  }

  .option.selected {
    border-color: var(--lime);
    background: rgba(200, 245, 60, 0.08);
    box-shadow: 0 0 0 1px rgba(200, 245, 60, 0.2);
  }

  .option.correct {
    border-color: var(--green);
    background: rgba(74, 222, 128, 0.1);
  }

  .option.wrong {
    border-color: var(--pink);
    background: rgba(255, 92, 122, 0.1);
  }

  .letter {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    flex: none;
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.06);
    color: var(--muted);
    font-family: var(--display);
    font-size: 11px;
    font-weight: 700;
  }

  .selected .letter {
    background: var(--lime);
    color: var(--lime-ink);
  }

  .correct .letter {
    background: var(--green);
    color: #04140a;
  }

  .wrong .letter {
    background: var(--pink);
    color: #fff;
  }

  .value {
    font-size: 16px;
    font-weight: 600;
  }

  .state {
    display: grid;
    place-items: center;
    margin-left: auto;
    color: var(--green);
  }

  .wrong .state {
    color: var(--pink);
  }

  .bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .hint-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 8px 0;
    border: 0;
    background: none;
    color: var(--muted);
    font-size: 13px;
    font-weight: 500;
    transition: color 0.2s;
  }

  .hint-btn:hover {
    color: var(--amber);
  }

  .hint {
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px dashed rgba(255, 210, 74, 0.35);
    background: rgba(255, 210, 74, 0.06);
    color: #e8dca7;
  }

  .banner {
    display: flex;
    gap: 12px;
    padding: 14px;
    border-radius: 14px;
    border: 1px solid;
  }

  .banner.ok {
    border-color: rgba(74, 222, 128, 0.3);
    background: rgba(74, 222, 128, 0.07);
  }

  .banner.no {
    border-color: rgba(255, 92, 122, 0.3);
    background: rgba(255, 92, 122, 0.07);
  }

  .banner-icon {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    flex: none;
    border-radius: 50%;
    background: rgba(74, 222, 128, 0.16);
    color: var(--green);
  }

  .banner.no .banner-icon {
    background: rgba(255, 92, 122, 0.16);
    color: var(--pink);
  }

  .banner strong {
    font-size: 14px;
  }

  .banner p {
    margin-top: 3px;
    color: var(--muted);
  }

  .solution {
    padding: 16px;
    border-radius: 16px;
    border: 1px solid var(--line);
    background: rgba(255, 255, 255, 0.025);
  }

  .solution-title {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 12px;
    font-family: var(--display);
    font-size: 12px;
    font-weight: 700;
    color: var(--lime);
  }

  .solution ol {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .solution li {
    display: flex;
    gap: 9px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--soft);
  }

  .solution li span {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    flex: none;
    margin-top: 1px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.07);
    color: var(--muted);
    font-size: 10px;
    font-weight: 700;
  }

  .formula {
    margin-top: 14px;
    padding: 10px 12px;
    border-radius: 10px;
    background: rgba(200, 245, 60, 0.07);
    border: 1px solid rgba(200, 245, 60, 0.18);
    color: var(--lime);
    font-size: 13px;
    overflow-x: auto;
  }

  .next {
    align-self: flex-start;
  }

  @media (max-width: 640px) {
    .options {
      grid-template-columns: 1fr;
    }

    .time {
      margin-left: 0;
    }

    .bottom {
      flex-direction: column-reverse;
      align-items: stretch;
    }

    .bottom .btn {
      width: 100%;
    }

    .hint-btn {
      justify-content: center;
    }
  }
</style>
