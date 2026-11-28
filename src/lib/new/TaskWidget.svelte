<script lang="ts">
  import { onMount } from 'svelte';
  import Button from './Button.svelte';
  import Icon from '../components/Icon.svelte';
  import type { Task } from '../learning/tasks';
  import { recordAttempt } from '../learning/progress.svelte';

  let {
    task,
    onnext,
    compact = false,
  }: { task: Task; onnext?: () => void; compact?: boolean } = $props();

  let selected = $state<number | null>(null);
  let checked = $state(false);
  let hint = $state(false);
  let lastId = $state('');

  const letters = ['A', 'B', 'C', 'D'];
  const correct = $derived(checked && selected === task.answer);
  const wrong = $derived(checked && selected !== task.answer);

  $effect(() => {
    if (task.id !== lastId) {
      lastId = task.id;
      selected = null;
      checked = false;
      hint = false;
    }
  });

  function check(): void {
    if (selected === null) return;
    checked = true;
    recordAttempt(task.id, selected === task.answer, 60);
  }

  function optionState(i: number): 'idle' | 'selected' | 'correct' | 'wrong' {
    if (!checked) return selected === i ? 'selected' : 'idle';
    if (i === task.answer) return 'correct';
    if (i === selected) return 'wrong';
    return 'idle';
  }

  function onKey(e: KeyboardEvent): void {
    if (checked || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }
    if (e.key >= '1' && e.key <= '4') {
      selected = Number(e.key) - 1;
      e.preventDefault();
      return;
    }
    if (e.key === 'Enter' && selected !== null && !target?.closest('button, a, summary')) {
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

<div class="sn-task" class:compact role="group" aria-label="Задание">
  <div class="meta">
    <span class="tag">№ {task.number.replace('Задание ', '')}</span>
    <span class="tag">{task.topic}</span>
    <span class="tag">{task.difficulty}</span>
    <span class="time"><Icon name="clock" size={13} /> {task.minutes} мин</span>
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
          <span class="mark"><Icon name="check" size={15} /></span>
        {:else if checked && i === selected}
          <span class="mark"><Icon name="close" size={15} /></span>
        {/if}
      </button>
    {/each}
  </div>

  {#if checked}
    <div class="result" class:ok={correct} class:no={wrong} role="status">
      <span class="res-icon">
        <Icon name={correct ? 'check' : 'close'} size={16} />
      </span>
      <div>
        <strong>{correct ? 'Верно' : 'Пока не то'}</strong>
        <p>
          {correct
            ? 'Ответ совпал. Ниже — короткий разбор, чтобы закрепить.'
            : `Правильный ответ — ${task.options[task.answer]}. Смотри разбор спокойно.`}
        </p>
      </div>
    </div>

    <div class="solution">
      <p class="sol-title"><Icon name="book" size={14} /> Разбор</p>
      <ol>
        {#each task.solution as line, i (i)}
          <li><span>{i + 1}</span>{line}</li>
        {/each}
      </ol>
      <p class="formula sn-mono">{task.formula}</p>
    </div>

    {#if onnext}
      <div class="actions">
        <Button size="sm" arrow onclick={onnext}>Следующее задание</Button>
      </div>
    {/if}
  {:else}
    <div class="actions">
      <button class="hint-btn" onclick={() => (hint = !hint)}>
        <Icon name="spark" size={14} />
        {hint ? 'Скрыть подсказку' : 'Подсказка'}
      </button>
      <Button size="sm" disabled={selected === null} onclick={check}>Проверить</Button>
    </div>
    {#if hint}
      <p class="hint">{task.hint}</p>
    {/if}
  {/if}
</div>

<style>
  .sn-task {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .tag,
  .time {
    padding: 5px 9px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--sn-muted);
  }

  .time {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-left: auto;
    border-color: transparent;
    padding-inline: 0;
    color: var(--sn-dim);
  }

  .question {
    white-space: pre-line;
    font-size: clamp(20px, 2vw, 26px);
    font-weight: 600;
    line-height: 1.45;
    letter-spacing: -0.02em;
  }

  .options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 58px;
    padding: 11px 14px;
    border: 1px solid var(--sn-grid);
    border-radius: var(--sn-radius);
    background: transparent;
    color: var(--sn-ink);
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.2s,
      background 0.2s,
      color 0.2s;
  }

  .option:hover {
    border-color: var(--sn-orange-ink);
    background: var(--sn-paper);
  }

  .option.selected {
    border-color: var(--sn-orange-ink);
    background: var(--sn-orange-soft);
  }

  .option.correct {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .option.wrong {
    border-color: var(--sn-orange);
    background: var(--sn-orange-soft);
    color: var(--sn-ink);
  }

  .letter {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    flex: none;
    border: 1px solid var(--sn-grid-strong);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .selected .letter {
    border-color: var(--sn-ink);
    color: var(--sn-ink);
  }

  .correct .letter {
    border-color: var(--sn-paper);
    color: var(--sn-paper);
  }

  .wrong .letter {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .value {
    font-size: 15px;
    font-weight: 500;
  }

  .mark {
    display: grid;
    place-items: center;
    margin-left: auto;
  }

  .correct .mark {
    color: var(--sn-paper);
  }

  .wrong .mark {
    color: var(--sn-orange-ink);
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .hint-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 0;
    border: 0;
    background: none;
    color: var(--sn-muted);
    font-size: var(--sn-text);
    cursor: pointer;
    transition: color 0.2s;
  }

  .hint-btn:hover {
    color: var(--sn-orange-ink);
  }

  .hint {
    padding: 12px 14px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
    font-size: var(--sn-text);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .result {
    display: flex;
    gap: 12px;
    padding: 14px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .result.ok {
    border-left: 3px solid var(--sn-ink);
  }

  .result.no {
    border-left: 3px solid var(--sn-orange);
  }

  .res-icon {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    flex: none;
    border: 1px solid var(--sn-grid);
  }

  .result.ok .res-icon {
    background: var(--sn-ink);
    color: var(--sn-paper);
    border-color: var(--sn-ink);
  }

  .result.no .res-icon {
    color: var(--sn-orange-ink);
    border-color: var(--sn-orange);
  }

  .result strong {
    display: block;
    font-size: var(--sn-text);
  }

  .result p {
    margin-top: 3px;
    font-size: var(--sn-text);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .solution {
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
  }

  .sol-title {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 12px;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .solution ol {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .solution li {
    display: flex;
    gap: 9px;
    font-size: var(--sn-text);
    line-height: 1.5;
    color: var(--sn-ink-2);
  }

  .solution li span {
    display: grid;
    place-items: center;
    width: 19px;
    height: 19px;
    flex: none;
    margin-top: 1px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .formula {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px dashed var(--sn-grid-strong);
    color: var(--sn-ink);
    font-size: var(--sn-text);
    letter-spacing: 0.02em;
    text-transform: none;
  }

  .compact .question {
    font-size: 18px;
  }

  @media (max-width: 640px) {
    .options {
      grid-template-columns: 1fr;
    }

    .time {
      margin-left: 0;
    }

    .actions {
      flex-direction: column-reverse;
      align-items: stretch;
    }

    .actions :global(.sn-btn) {
      width: 100%;
    }

    .hint-btn {
      justify-content: center;
    }
  }
</style>
