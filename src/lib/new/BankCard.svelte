<script lang="ts">
  import type { BankTask } from '../exam';
  import { similarTasks } from '../exam';
  import { boards } from '../board.svelte';
  import { href } from '../router.svelte';
  import type { SubjectId } from '../data';

  let { item, subject }: { item: BankTask; subject: SubjectId } = $props();

  let picked = $state<number | null>(null);
  let shown = $state(false);
  let similarOpen = $state(false);
  const added = $derived(boards.hasTask(item.task.id));

  const similar = $derived(similarTasks(subject, item.task));
  const correct = $derived(item.task.answer);

  function choose(index: number): void {
    if (shown) return;
    picked = index;
  }

  function reveal(): void {
    shown = true;
  }

  function toBoard(): void {
    const count = boards.current.cards.length;
    boards.addCard(item.task.id, 80 + (count % 3) * 380, 80 + Math.floor(count / 3) * 320);
  }
</script>

<article class="task">
  <header>
    <span class="code">{item.code}</span>
    <span class="topic">{item.task.topic}</span>
    <span class="meta">{item.task.difficulty} · {item.task.minutes} мин</span>
  </header>

  <p class="question">{item.task.question}</p>

  <div class="options" role="group" aria-label="Варианты ответа">
    {#each item.task.options as option, i (option)}
      <button
        type="button"
        class="option"
        class:picked={picked === i}
        class:right={shown && i === correct}
        class:wrong={shown && picked === i && i !== correct}
        onclick={() => choose(i)}
        disabled={shown}
      >
        <span class="letter">{String.fromCharCode(65 + i)}</span>
        <span>{option}</span>
      </button>
    {/each}
  </div>

  <div class="row">
    <button type="button" class="answer-btn" onclick={reveal} disabled={shown}>
      {shown ? 'Ответ и решение' : 'Показать ответ'}
    </button>
    <button type="button" class="ghost" class:active={similarOpen} onclick={() => (similarOpen = !similarOpen)}>
      Аналогичные задачи
    </button>
    <button type="button" class="ghost" class:active={added} onclick={toBoard} disabled={added}>
      {added ? 'На доске' : 'На доску'}
    </button>
    {#if added}
      <a class="to-board" href={href('/board')}>открыть →</a>
    {/if}
  </div>

  {#if shown}
    <div class="solution">
      <p class="answer">Правильный ответ: <strong>{item.task.options[correct]}</strong></p>
      <ol>
        {#each item.task.solution as step (step)}
          <li>{step}</li>
        {/each}
      </ol>
      <p class="formula">{item.task.formula}</p>
    </div>
  {/if}

  {#if similarOpen}
    <div class="similar">
      {#if similar.length === 0}
        <p class="none">Похожих задач пока нет.</p>
      {:else}
        {#each similar as alt (alt.task.id)}
          <div class="alt">
            <span class="alt-code">{alt.code}</span>
            <p>{alt.task.question}</p>
            <details>
              <summary>ответ</summary>
              <p class="alt-answer">{alt.task.options[alt.task.answer]}</p>
            </details>
          </div>
        {/each}
      {/if}
    </div>
  {/if}
</article>

<style>
  .task {
    padding: clamp(16px, 2.2vw, 24px);
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  header {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 12px;
    margin-bottom: 12px;
  }

  .code {
    padding: 3px 8px;
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-family: var(--sn-mono);
    font-size: 12px;
    letter-spacing: 0.04em;
  }

  .topic {
    font-size: 13px;
    font-weight: 600;
  }

  .meta {
    margin-left: auto;
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .question {
    max-width: 70ch;
    font-size: clamp(15px, 1.5vw, 17px);
    line-height: 1.5;
  }

  .options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin: 16px 0;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper);
    font-size: 14px;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }

  .option:hover:not(:disabled) {
    border-color: var(--sn-ink);
  }

  .option:disabled {
    cursor: default;
  }

  .letter {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    flex: none;
    border: 1px solid var(--sn-grid-strong);
    font-family: var(--sn-mono);
    font-size: 11px;
  }

  .picked {
    border-color: var(--sn-ink);
  }

  .right {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .right .letter {
    border-color: var(--sn-paper);
  }

  .wrong {
    border-color: var(--sn-orange-ink);
    color: var(--sn-orange-ink);
  }

  .row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .answer-btn {
    padding: 9px 14px;
    border: 1px solid var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  .answer-btn:disabled {
    opacity: 0.55;
    cursor: default;
  }

  .ghost {
    padding: 9px 12px;
    border: 1px solid var(--sn-grid);
    background: none;
    font-size: 13px;
    color: var(--sn-ink);
    cursor: pointer;
  }

  .ghost:hover:not(:disabled) {
    border-color: var(--sn-orange-ink);
    color: var(--sn-orange-ink);
  }

  .ghost.active {
    border-color: var(--sn-ink);
    background: var(--sn-paper-2);
  }

  .ghost:disabled {
    color: var(--sn-dim);
    cursor: default;
  }

  .to-board {
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .solution {
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px dashed var(--sn-grid-strong);
  }

  .answer {
    font-size: 15px;
  }

  .solution ol {
    margin: 10px 0 0;
    padding-left: 20px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .formula {
    margin-top: 12px;
    font-family: var(--sn-mono);
    font-size: 12px;
    color: var(--sn-orange-ink);
  }

  .similar {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px dashed var(--sn-grid);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .alt {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 10px;
    font-size: 14px;
  }

  .alt p {
    line-height: 1.45;
  }

  .alt-code {
    font-family: var(--sn-mono);
    font-size: 11px;
    color: var(--sn-dim);
  }

  .alt details {
    font-size: 12px;
  }

  .alt summary {
    cursor: pointer;
    color: var(--sn-orange-ink);
    list-style: none;
  }

  .alt-answer {
    margin-top: 4px;
    font-weight: 600;
  }

  .none {
    color: var(--sn-muted);
    font-size: 13px;
  }

  @media (max-width: 640px) {
    .options {
      grid-template-columns: 1fr;
    }

    .alt {
      grid-template-columns: auto minmax(0, 1fr);
    }
  }
</style>
