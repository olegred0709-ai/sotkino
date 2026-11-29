<script lang="ts">
  import { EXAMS, bankTasks, examSummary, tasksForNumber, topicsForNumber, type BankTask } from '../lib/exam';
  import { SUBJECTS, subjectById, type Subject, type SubjectId } from '../lib/data';
  import { href, navigate } from '../lib/router.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import { plural } from '../lib/plural';
  import BankCard from '../lib/new/BankCard.svelte';

  let { id, no, topic }: { id?: SubjectId; no?: number; topic?: number } = $props();

  const subject = $derived(id ? (subjectById(id) as Subject) : null);
  const exam = $derived(id ? EXAMS[id] : null);
  const items = $derived(id ? bankTasks(id) : []);
  const item = $derived(id && no ? exam?.items.find((row) => row.no === no) : undefined);
  const topics = $derived(id && no ? topicsForNumber(id, no) : []);
  const currentTopic = $derived(topic !== undefined ? topics[topic] : undefined);

  const crumbs = $derived.by(() => {
    const list: { label: string; href?: string }[] = [
      { label: 'Главная', href: href('/') },
      { label: 'Банк задач', href: href('/bank') },
    ];
    if (subject) list.push({ label: subject.name, href: href(`/bank/${subject.id}`) });
    if (id && no) list.push({ label: `Задание ${no}`, href: href(`/bank/${id}/${no}`) });
    if (currentTopic) list.push({ label: currentTopic.title });
    return list;
  });
</script>

<svelte:head>
  <title>
    {subject ? `Банк задач · ${subject.name}` : 'Банк задач'} — Соткино
  </title>
</svelte:head>

<div class="page">
  <section class="head">
    <div class="sn-container">
      <Crumbs items={crumbs} />

      {#if !subject}
        <div class="head-row">
          <div>
            <p class="sn-label">банк задач</p>
            <h1>Все задачи по номерам ЕГЭ</h1>
            <p class="lead">
              Выберите предмет, затем номер задания. У каждой задачи есть свой код —
              по нему её легко найти и прорешать ещё раз.
            </p>
          </div>
        </div>
      {:else if !no}
        <div class="head-row">
          <div>
            <p class="sn-label">{exam?.name}</p>
            <h1>{subject.name}: задания</h1>
            <p class="lead">
              {exam?.items.length} заданий · {exam?.minutes} минут на экзамен ·
              {items.length} {plural(items.length, ['задача', 'задачи', 'задач'])} в банке.
              Выберите номер, чтобы открыть темы.
            </p>
          </div>
          <div class="head-side">
            <a class="side-link" href={href('#/board')}>Доска для решения →</a>
          </div>
        </div>
      {:else if !currentTopic}
        <div class="head-row">
          <div>
            <p class="sn-label">{exam?.name}</p>
            <h1>Задание {no}</h1>
            <p class="lead">{item?.title} · {tasksForNumber(subject.id, no).length} {plural(tasksForNumber(subject.id, no).length, ['задача', 'задачи', 'задач'])} в банке</p>
          </div>
        </div>
      {:else}
        <div class="head-row">
          <div>
            <p class="sn-label">Задание {no} · {item?.title}</p>
            <h1>{currentTopic.title}</h1>
            <p class="lead">{currentTopic.items.length} {plural(currentTopic.items.length, ['задача', 'задачи', 'задач'])} с решением. Каждая помечена кодом.</p>
          </div>
        </div>
      {/if}
    </div>
  </section>

  <section class="body">
    <div class="sn-container">
      {#if !subject}
        <div class="subjects">
          {#each SUBJECTS as item (item.id)}
            {@const summary = examSummary(item.id)}
            <a class="subject" href={href(`/bank/${item.id}`)}>
              <span class="subject-name">{item.name}</span>
              <span class="subject-exam">{summary.exam.name}</span>
              <span class="subject-meta">
                {summary.exam.items.length} заданий · {summary.count} задач
              </span>
              <span class="subject-go">Открыть →</span>
            </a>
          {/each}
        </div>
      {:else if !no}
        <div class="numbers">
          {#each exam?.items ?? [] as row (row.no)}
            {@const count = tasksForNumber(subject.id, row.no).length}
            {#if count > 0}
              <a class="number" href={href(`/bank/${subject.id}/${row.no}`)}>
                <span class="num">{String(row.no).padStart(2, '0')}</span>
                <span class="num-body">
                  <strong>{row.title}</strong>
                  <span class="num-meta">{count} {plural(count, ['задача', 'задачи', 'задач'])} · часть {row.part}</span>
                </span>
                <span class="num-arrow">→</span>
              </a>
            {:else}
              <div class="number soon">
                <span class="num">{String(row.no).padStart(2, '0')}</span>
                <span class="num-body">
                  <strong>{row.title}</strong>
                  <span class="num-meta">задачи готовятся</span>
                </span>
              </div>
            {/if}
          {/each}
        </div>
      {:else if !currentTopic}
        {#if topics.length === 0}
          <p class="empty">По этому заданию задачи ещё готовятся. Загляните в соседние номера.</p>
        {:else}
          <div class="topics">
            {#each topics as group, i (group.title)}
              <a class="topic" href={href(`/bank/${subject.id}/${no}/${i}`)}>
                <span class="topic-count">{String(group.items.length).padStart(2, '0')}</span>
                <span class="topic-body">
                  <strong>{group.title}</strong>
                  <span>{group.items.map((task) => task.code).join(' · ')}</span>
                </span>
                <span class="num-arrow">→</span>
              </a>
            {/each}
          </div>
        {/if}
      {:else}
        <div class="tasks">
          {#each currentTopic.items as task (task.task.id)}
            <BankCard item={task} subject={subject.id} />
          {/each}
        </div>
        <div class="back">
          <button type="button" class="back-btn" onclick={() => navigate(`/bank/${subject.id}/${no}`)}>
            ← Все темы задания {no}
          </button>
        </div>
      {/if}
    </div>
  </section>
</div>

<style>
  .head {
    padding: clamp(24px, 4vw, 44px) 0 clamp(22px, 3vw, 32px);
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
  }

  .head-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-top: 18px;
  }

  h1 {
    margin: 10px 0 12px;
    font-size: clamp(32px, 4.6vw, 56px);
    line-height: 1.06;
    letter-spacing: -0.05em;
  }

  .lead {
    max-width: 62ch;
    color: var(--sn-muted);
    font-size: clamp(14px, 1.4vw, 17px);
    line-height: 1.55;
  }

  .head-side {
    flex: none;
  }

  .side-link {
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .body {
    padding: clamp(28px, 4vw, 48px) 0 clamp(48px, 7vw, 80px);
  }

  .subjects {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }

  .subject {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: clamp(20px, 2.4vw, 30px);
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition: border-color 0.2s;
  }

  .subject:hover {
    border-color: var(--sn-orange-ink);
  }

  .subject-name {
    font-family: var(--sn-display);
    font-size: clamp(24px, 2.6vw, 32px);
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  .subject-exam {
    font-size: 13px;
    color: var(--sn-muted);
  }

  .subject-meta {
    margin-top: 10px;
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .subject-go {
    margin-top: 18px;
    font-size: 13px;
    font-weight: 600;
    color: var(--sn-orange-ink);
  }

  .numbers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .number {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition: border-color 0.2s;
  }

  a.number:hover {
    border-color: var(--sn-orange-ink);
  }

  .number.soon {
    background: transparent;
    color: var(--sn-dim);
  }

  .num {
    font-family: var(--sn-display);
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.04em;
    color: var(--sn-ink);
    min-width: 42px;
  }

  .number.soon .num {
    color: var(--sn-dim);
  }

  .num-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .num-body strong {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .num-meta {
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.04em;
    color: var(--sn-dim);
  }

  .num-arrow {
    margin-left: auto;
    color: var(--sn-dim);
  }

  .topics {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .topic {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 18px 20px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition: border-color 0.2s;
  }

  .topic:hover {
    border-color: var(--sn-orange-ink);
  }

  .topic-count {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    flex: none;
    border: 1px solid var(--sn-grid-strong);
    font-family: var(--sn-mono);
    font-size: 12px;
  }

  .topic-body {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .topic-body strong {
    font-size: 17px;
    letter-spacing: -0.02em;
  }

  .topic-body span {
    font-family: var(--sn-mono);
    font-size: 11px;
    color: var(--sn-dim);
  }

  .tasks {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .back {
    margin-top: 22px;
  }

  .back-btn {
    padding: 10px 14px;
    border: 1px solid var(--sn-grid);
    background: none;
    font-size: 13px;
    cursor: pointer;
  }

  .back-btn:hover {
    border-color: var(--sn-ink);
  }

  .empty {
    padding: 30px 0;
    color: var(--sn-muted);
  }

  @media (max-width: 900px) {
    .subjects {
      grid-template-columns: 1fr;
    }

    .numbers {
      grid-template-columns: 1fr;
    }

    .head-row {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }
  }
</style>
