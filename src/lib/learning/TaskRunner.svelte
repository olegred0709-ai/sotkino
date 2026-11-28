<script lang="ts">
  import Button from '../new/Button.svelte';
  import Icon from '../components/Icon.svelte';
  import Ring from '../new/Ring.svelte';
  import type { Task } from '../learning/tasks';
  import { taskById } from '../learning/tasks';
  import { recordAttempt } from '../learning/progress.svelte';

  let {
    tasks,
    mode = 'practice',
    seconds,
    title = '',
    onrestart,
    onexit,
    exitLabel = 'Выйти',
  }: {
    tasks: Task[];
    mode?: 'practice' | 'exam';
    seconds?: number;
    title?: string;
    onrestart?: () => void;
    onexit?: () => void;
    exitLabel?: string;
  } = $props();

  const letters = ['A', 'B', 'C', 'D'];

  let index = $state(0);
  let selected = $state<number | null>(null);
  let checked = $state(false);
  let hint = $state(false);
  let finished = $state(false);
  let answers = $state<{ taskId: string; selected: number; correct: boolean }[]>([]);
  let startedAt = Date.now();
  let taskStartedAt = Date.now();
  let spent = $state(0);
  let remaining = $state(0);

  const current = $derived(tasks[index]);
  const total = $derived(tasks.length);
  const correctCount = $derived(answers.filter((answer) => answer.correct).length);
  const accuracy = $derived(answers.length ? Math.round((correctCount / answers.length) * 100) : 0);
  const isExam = $derived(mode === 'exam');
  const timeLabel = $derived(
    `${String(Math.floor((isExam ? remaining : spent) / 60)).padStart(2, '0')}:${String(
      (isExam ? remaining : spent) % 60,
    ).padStart(2, '0')}`,
  );
  const resultRows = $derived(
    answers
      .map((answer) => {
        const task = taskById(answer.taskId);
        return task ? { ...answer, task } : null;
      })
      .filter((row): row is NonNullable<typeof row> => row !== null),
  );
  const spentLabel = $derived(
    spent < 60 ? `${Math.max(1, Math.round(spent))} сек` : `${Math.round(spent / 60)} мин`,
  );

  $effect(() => {
    remaining = seconds ?? 0;
  });

  $effect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      spent = Math.floor((Date.now() - startedAt) / 1000);
      if (isExam && seconds) {
        remaining = Math.max(0, seconds - spent);
        if (remaining === 0) finish();
      }
    }, 1000);
    return () => window.clearInterval(id);
  });

  function restart(): void {
    index = 0;
    selected = null;
    checked = false;
    hint = false;
    finished = false;
    answers = [];
    startedAt = Date.now();
    taskStartedAt = Date.now();
    spent = 0;
    remaining = seconds ?? 0;
  }

  function check(): void {
    if (selected === null || checked || !current) return;
    checked = true;
    const isCorrect = selected === current.answer;
    answers = [...answers, { taskId: current.id, selected, correct: isCorrect }];
    recordAttempt(current.id, isCorrect, (Date.now() - taskStartedAt) / 1000);
  }

  function next(): void {
    if (!checked) {
      check();
      return;
    }
    if (index + 1 >= total) {
      finish();
      return;
    }
    index += 1;
    selected = null;
    checked = false;
    hint = false;
    taskStartedAt = Date.now();
  }

  function finish(): void {
    spent = Math.min(
      isExam && seconds ? seconds : Number.POSITIVE_INFINITY,
      Math.floor((Date.now() - startedAt) / 1000),
    );
    if (isExam && seconds) remaining = Math.max(0, seconds - spent);
    finished = true;
  }

  function optionState(i: number): 'idle' | 'selected' | 'correct' | 'wrong' {
    if (!current) return 'idle';
    if (!checked) return selected === i ? 'selected' : 'idle';
    if (isExam) return selected === i ? 'selected' : 'idle';
    if (i === current.answer) return 'correct';
    if (i === selected) return 'wrong';
    return 'idle';
  }

  function onKey(event: KeyboardEvent): void {
    if (finished || !current) return;
    if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }
    if (event.key >= '1' && event.key <= '4') {
      if (!checked) selected = Number(event.key) - 1;
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter') {
      if (!target?.closest('button, a, summary')) {
        if (checked) next();
        else if (selected !== null) check();
        event.preventDefault();
      }
      return;
    }
    if (!isExam && (event.key.toLowerCase() === 'h' || event.key.toLowerCase() === 'р')) {
      hint = !hint;
      event.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="runner">
  {#if tasks.length === 0}
    <div class="empty">
      <span class="empty-mark" aria-hidden="true">0</span>
      <h3>Здесь пока нет заданий</h3>
      <p>Выбери другую тему или вернись к списку предметов.</p>
      {#if onexit}
        <Button size="sm" onclick={onexit}>{exitLabel}</Button>
      {/if}
    </div>
  {:else if finished}
    <div class="summary" role="status">
      <div class="summary-top">
        <div class="summary-copy">
          <span class="sn-label">{isExam ? 'Вариант завершён' : 'Тренировка завершена'}</span>
          <h3>{correctCount} из {answers.length} верно</h3>
          <p>
            {#if answers.length < total}
              Отвечено {answers.length} из {total} заданий — остальные не вошли в результат.
            {:else if accuracy === 100}
              Чистая работа. Можно переходить к следующей теме.
            {:else if accuracy >= 70}
              Хороший результат. Разбери ошибки и закрепи похожими задачами.
            {:else}
              Ничего страшного: разбор ниже важнее цифры на экране.
            {/if}
          </p>
        </div>
        <Ring value={accuracy} size={92} stroke={6} />
      </div>

      <div class="summary-stats">
        <div><span class="sn-mono">верно</span><strong>{correctCount}</strong></div>
        <div><span class="sn-mono">ошибки</span><strong>{answers.length - correctCount}</strong></div>
        <div><span class="sn-mono">точность</span><strong>{accuracy}%</strong></div>
        <div><span class="sn-mono">время</span><strong>{spentLabel}</strong></div>
      </div>

      <div class="review-list">
        {#each resultRows as row, i (row.taskId + i)}
          <details class="review-row" class:ok={row.correct}>
            <summary>
              <span class="review-num sn-mono">{String(i + 1).padStart(2, '0')}</span>
              <span class="review-main">
                <strong>{row.task.topic}</strong>
                <span>{row.task.number}</span>
              </span>
              <span class="review-mark" aria-label={row.correct ? 'Верно' : 'Ошибка'}>
                {#if row.correct}
                  <Icon name="check" size={15} />
                {:else}
                  <Icon name="close" size={15} />
                {/if}
              </span>
            </summary>
            <div class="review-body">
              <p class="review-q">{row.task.question}</p>
              <p class="review-answer">
                Твой ответ: <b>{row.task.options[row.selected]}</b>
                {#if !row.correct}
                  <span>· верный: <b>{row.task.options[row.task.answer]}</b></span>
                {/if}
              </p>
              <ol class="review-solution">
                {#each row.task.solution as line, j (j)}
                  <li><span>{j + 1}</span>{line}</li>
                {/each}
              </ol>
              <p class="review-formula sn-mono">{row.task.formula}</p>
            </div>
          </details>
        {/each}
      </div>

      <div class="summary-actions">
        {#if onrestart}
          <Button size="sm" onclick={onrestart}>Пройти ещё раз</Button>
        {/if}
        {#if onexit}
          <Button size="sm" variant="ghost" onclick={onexit}>{exitLabel}</Button>
        {/if}
      </div>
    </div>
  {:else if current}
    <div class="bar">
      <div class="bar-left">
        <span class="bar-title sn-mono">{title || current.subject}</span>
        <span class="bar-count sn-mono">{index + 1} / {total}</span>
      </div>
      <span class="timer sn-mono" class:low={isExam && remaining <= 60}>
        <Icon name="clock" size={13} />
        {isExam ? 'осталось' : 'прошло'} {timeLabel}
      </span>
    </div>

    <div class="track" aria-hidden="true">
      <span style:width="{(index / total) * 100}%"></span>
    </div>

    <div class="task-card">
      <div class="meta">
        <span class="tag">№ {current.number.replace('Задание ', '')}</span>
        <span class="tag">{current.topic}</span>
        <span class="tag">{current.difficulty}</span>
        <span class="time sn-mono"><Icon name="clock" size={13} /> {current.minutes} мин</span>
      </div>

      <p class="question">{current.question}</p>

      <div class="options" role="radiogroup" aria-label="Варианты ответа">
        {#each current.options as option, i (option)}
          <button
            class="option {optionState(i)}"
            role="radio"
            aria-checked={selected === i}
            disabled={checked}
            onclick={() => {
              if (!checked) selected = i;
            }}
          >
            <span class="letter">{letters[i]}</span>
            <span class="value">{option}</span>
            {#if checked && !isExam && i === current.answer}
              <span class="mark"><Icon name="check" size={15} /></span>
            {:else if checked && !isExam && i === selected}
              <span class="mark"><Icon name="close" size={15} /></span>
            {/if}
          </button>
        {/each}
      </div>

      {#if checked}
        {#if isExam}
          <div class="result accepted" role="status">
            <span class="res-icon"><Icon name="check" size={16} /></span>
            <div>
              <strong>Ответ принят</strong>
              <p>Разбор и правильные ответы будут в конце варианта.</p>
            </div>
          </div>
        {:else}
          <div class="result" class:ok={selected === current.answer} class:no={selected !== current.answer} role="status">
            <span class="res-icon">
              <Icon name={selected === current.answer ? 'check' : 'close'} size={16} />
            </span>
            <div>
              <strong>{selected === current.answer ? 'Верно' : 'Пока не то'}</strong>
              <p>
                {selected === current.answer
                  ? 'Ответ совпал. Разбор ниже — для закрепления.'
                  : `Правильный ответ — ${current.options[current.answer]}. Спокойно смотри разбор.`}
              </p>
            </div>
          </div>

          <div class="solution">
            <p class="sol-title"><Icon name="book" size={14} /> Разбор</p>
            <ol>
              {#each current.solution as line, i (i)}
                <li><span>{i + 1}</span>{line}</li>
              {/each}
            </ol>
            <p class="formula sn-mono">{current.formula}</p>
          </div>
        {/if}

        <div class="actions">
          {#if index + 1 >= total}
            <Button size="sm" arrow onclick={finish}>{isExam ? 'Завершить вариант' : 'Показать итоги'}</Button>
          {:else}
            <Button size="sm" arrow onclick={next}>Следующее задание</Button>
          {/if}
        </div>
      {:else}
        <div class="actions">
          {#if !isExam}
            <button class="hint-btn" type="button" onclick={() => (hint = !hint)}>
              <Icon name="spark" size={14} />
              {hint ? 'Скрыть подсказку' : 'Подсказка'}
            </button>
          {:else}
            <span class="exam-note sn-mono">без подсказок · как на экзамене</span>
          {/if}
          <Button size="sm" disabled={selected === null} onclick={check}>Проверить</Button>
        </div>
        {#if hint && !isExam}
          <p class="hint">{current.hint}</p>
        {/if}
      {/if}
    </div>
  {/if}
</div>

<style>
  .runner {
    min-width: 0;
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  .bar-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .bar-title {
    color: var(--sn-orange-ink);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font-size: var(--sn-small);
  }

  .bar-count {
    color: var(--sn-dim);
  }

  .timer {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 8px;
    border: 1px solid var(--sn-grid);
    color: var(--sn-muted);
    font-size: var(--sn-small);
    white-space: nowrap;
  }

  .timer.low {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .track {
    height: 3px;
    margin-bottom: 14px;
    background: var(--sn-grid);
    overflow: hidden;
  }

  .track span {
    display: block;
    height: 100%;
    background: var(--sn-orange);
    transition: width 0.4s var(--sn-ease);
  }

  .task-card {
    padding: clamp(18px, 3vw, 28px);
    border: 1px solid var(--sn-grid-strong);
    border-radius: var(--sn-radius);
    background: var(--sn-white);
  }

  .meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 16px;
  }

  .tag {
    padding: 4px 8px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-muted);
  }

  .time {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .question {
    white-space: pre-line;
    font-size: clamp(19px, 2vw, 25px);
    font-weight: 600;
    line-height: 1.45;
    letter-spacing: -0.02em;
  }

  .options {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 18px;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 56px;
    padding: 10px 13px;
    border: 1px solid var(--sn-grid);
    border-radius: var(--sn-radius);
    background: transparent;
    color: var(--sn-ink);
    text-align: left;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s, color 0.2s;
  }

  .option:hover:not(:disabled) {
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
  }

  .option:disabled {
    cursor: default;
  }

  .letter {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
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

  .result {
    display: flex;
    gap: 12px;
    margin-top: 16px;
    padding: 13px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .result.ok {
    border-left: 3px solid var(--sn-ink);
  }

  .result.no {
    border-left: 3px solid var(--sn-orange);
  }

  .result.accepted {
    border-left: 3px solid var(--sn-ink);
  }

  .res-icon {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    flex: none;
    border: 1px solid var(--sn-grid);
  }

  .result.ok .res-icon,
  .result.accepted .res-icon {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .result.no .res-icon {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .result strong {
    display: block;
    font-size: var(--sn-text);
  }

  .result p {
    margin-top: 3px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .solution {
    margin-top: 10px;
    padding: 14px 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
  }

  .sol-title {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 10px;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .solution ol {
    display: flex;
    flex-direction: column;
    gap: 7px;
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
    width: 18px;
    height: 18px;
    flex: none;
    margin-top: 2px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .formula {
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px dashed var(--sn-grid-strong);
    color: var(--sn-ink);
    font-size: var(--sn-text);
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 18px;
    padding-top: 14px;
    border-top: 1px solid var(--sn-grid);
  }

  .hint-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 0;
    border: 0;
    background: none;
    color: var(--sn-muted);
    font-size: var(--sn-small);
    cursor: pointer;
  }

  .hint-btn:hover {
    color: var(--sn-orange-ink);
  }

  .hint {
    margin-top: 8px;
    padding: 11px 13px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .exam-note {
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  /* ───────── итоги ───────── */

  .summary {
    padding: clamp(18px, 3vw, 28px);
    border: 1px solid var(--sn-ink);
    background: var(--sn-white);
  }

  .summary-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .summary-copy h3 {
    margin: 8px 0 6px;
    font-size: clamp(26px, 3vw, 36px);
    line-height: 1.05;
  }

  .summary-copy p {
    max-width: 48ch;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .summary-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1px;
    margin: 14px 0;
    background: var(--sn-grid);
    border: 1px solid var(--sn-grid);
  }

  .summary-stats > div {
    padding: 10px 12px;
    background: var(--sn-paper);
  }

  .summary-stats span {
    display: block;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .summary-stats strong {
    display: block;
    margin-top: 2px;
    font-family: var(--sn-display);
    font-size: 18px;
    letter-spacing: -0.03em;
  }

  .review-list {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 14px;
  }

  .review-row {
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper);
  }

  .review-row[open] {
    background: var(--sn-white);
  }

  .review-row summary {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 11px;
    cursor: pointer;
    list-style: none;
  }

  .review-row summary::-webkit-details-marker {
    display: none;
  }

  .review-num {
    color: var(--sn-dim);
  }

  .review-main {
    flex: 1;
    min-width: 0;
  }

  .review-main strong {
    display: block;
    font-size: var(--sn-small);
    font-weight: 600;
  }

  .review-main span {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .review-mark {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    flex: none;
    border: 1px solid var(--sn-grid);
  }

  .review-row.ok .review-mark {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .review-row:not(.ok) .review-mark {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .review-body {
    padding: 0 12px 12px;
  }

  .review-q {
    margin-bottom: 8px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-ink-2);
  }

  .review-answer {
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .review-answer b {
    color: var(--sn-ink);
  }

  .review-solution {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
  }

  .review-solution li {
    display: flex;
    gap: 8px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .review-solution li span {
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    flex: none;
    margin-top: 1px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .review-formula {
    margin-top: 9px;
    padding-top: 8px;
    border-top: 1px dashed var(--sn-grid);
    color: var(--sn-ink);
    font-size: var(--sn-small);
  }

  .summary-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 18px;
  }

  .empty {
    padding: 40px 20px;
    border: 1px dashed var(--sn-grid-strong);
    text-align: center;
  }

  .empty-mark {
    display: grid;
    place-items: center;
    width: 46px;
    height: 46px;
    margin: 0 auto 12px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    color: var(--sn-dim);
  }

  .empty h3 {
    font-size: 20px;
  }

  .empty p {
    margin: 6px 0 16px;
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  @media (max-width: 640px) {
    .options {
      grid-template-columns: 1fr;
    }

    .summary-top {
      flex-direction: column;
      align-items: flex-start;
    }

    .summary-stats {
      grid-template-columns: 1fr 1fr;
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
