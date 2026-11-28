<script lang="ts">
  import { untrack } from 'svelte';
  import { SUBJECTS, subjectById, type Subject } from '../lib/data';
  import type { Task } from '../lib/learning/tasks';
  import { tasksBySubject, tasksByTopic, TOTAL_TASKS } from '../lib/learning/tasks';
  import { articlesBySubject } from '../lib/learning/theory';
  import {
    overallStats,
    subjectStats,
    topicStats,
    wrongTasks,
    nextTask,
    progress,
  } from '../lib/learning/progress.svelte';
  import TaskRunner from '../lib/learning/TaskRunner.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import Ring from '../lib/new/Ring.svelte';
  import Character from '../lib/new/Character.svelte';
  import { href, navigate, type SubjectId } from '../lib/router.svelte';

  let {
    subject,
    topic,
    review = false,
  }: { subject?: SubjectId; topic?: number; review?: boolean } = $props();

  let nonce = $state(0);

  const info = $derived(subject ? subjectById(subject) : undefined) as Subject | undefined;
  const topicObj = $derived(info && topic !== undefined ? info.topicsList[topic] : undefined);
  const stats = $derived(subject ? subjectStats(subject) : null);
  const overall = $derived(overallStats());
  const next = $derived(nextTask(progress.lastSubject));
  const allWrong = $derived(wrongTasks());

  const queue = $derived.by((): Task[] => {
    void nonce;
    if (!subject) return [];
    if (review) return untrack(() => wrongTasks(subject));
    if (topicObj) return tasksByTopic(subject, topicObj.title);
    return tasksBySubject(subject);
  });

  const queueKey = $derived(`${subject ?? 'all'}-${review ? 'review' : (topic ?? 'all')}-${nonce}`);

  const heading = $derived(
    review ? 'Работа над ошибками' : topicObj ? topicObj.title : 'Все темы',
  );

  const taskLink = (task: Task): string => {
    const item = subjectById(task.subject);
    const index = item ? item.topicsList.findIndex((t) => t.title === task.topic) : -1;
    return index >= 0 ? `/trainer/${task.subject}/${index}` : `/trainer/${task.subject}`;
  };

  const nextHref = $derived(taskLink(next));
  const nextSubject = $derived(subjectById(next.subject)?.name ?? '');

  const coachLine = $derived.by(() => {
    if (!stats || stats.attempts === 0) return 'Начни с первой темы. Ошибаться можно — разбор сразу покажет, где споткнулся.';
    if (stats.accuracy >= 80) return 'Точность выше 80% — хороший темп. Закрепи тему и переходи к следующей.';
    if (stats.wrong > 0) return 'Есть задания с ошибками. Открой «Работу над ошибками», пока они не забылись.';
    return 'Продолжай в том же темпе. Короткие подходы каждый день работают лучше марафонов.';
  });

  const theoryArticle = $derived(
    topicObj && subject
      ? articlesBySubject(subject).find((article) => article.taskTopic === topicObj.title)
      : undefined,
  );
</script>

<svelte:head>
  <title>{info ? `Тренажёр · ${info.name}` : 'Тренажёр'} — Соткино</title>
  <meta
    name="description"
    content="Реальные задания ЕГЭ по математике, физике и информатике с проверкой, подсказками и разбором. Прогресс сохраняется в браузере."
  />
</svelte:head>

<div class="page">
  <section class="top">
    <div class="sn-container">
      <Crumbs
        items={[
          { label: 'Главная', href: href('/') },
          ...(info
            ? [{ label: 'Тренажёр', href: href('/trainer') }, { label: info.name }]
            : [{ label: 'Тренажёр' }]),
        ]}
      />

      {#if info && stats}
        <div class="head-row">
          <div>
            <span class="sn-label">Тренажёр · {info.name}</span>
            <h1>{heading}</h1>
            <p class="sub">
              {#if review}
                {queue.length} заданий, где ты ошибался. Разбор появится после ответа — можно перерешать.
              {:else if topicObj}
                {queue.length} задания по теме · {stats.solved} из {stats.total} решено верно.
              {:else}
                Весь банк предмета: {stats.total} заданий. Прогресс сохраняется автоматически.
              {/if}
            </p>
          </div>
          <a class="all-link" href={href('/trainer')}>Все предметы →</a>
        </div>

        <div class="tabs" role="navigation" aria-label="Предмет">
          {#each SUBJECTS as item (item.id)}
            {@const st = subjectStats(item.id)}
            <a class="tab" class:active={item.id === subject} href={href(`/trainer/${item.id}`)} aria-current={item.id === subject ? 'page' : undefined}>
              {item.name}
              <span class="sn-mono">{st.solved}/{st.total}</span>
            </a>
          {/each}
        </div>
      {:else}
        <div class="head">
          <span class="sn-label">Практика</span>
          <h1>Тренажёр</h1>
          <p class="sub">
            {TOTAL_TASKS} заданий ЕГЭ с разбором. Каждый ответ сохраняется в браузере — можно закрыть вкладку и продолжить позже.
          </p>
        </div>
      {/if}
    </div>
  </section>

  {#if info && stats && subject}
    <section class="workspace">
      <div class="sn-container grid">
        <div class="main">
          <div class="main-bar">
            <span class="sn-mono">{stats.solved} из {stats.total} решено · точность {stats.accuracy}%</span>
            <span class="sn-mono dim">тема: {review ? 'ошибки' : topicObj ? topicObj.module : 'все'}</span>
          </div>

          {#key queueKey}
            <TaskRunner
              tasks={queue}
              title={review ? 'ошибки' : topicObj ? topicObj.title : info.name}
              onrestart={() => (nonce += 1)}
              onexit={() => navigate('/trainer')}
              exitLabel="К списку предметов"
            />
          {/key}
        </div>

        <aside class="side">
          <div class="side-card">
            <div class="between">
              <h2>Темы</h2>
              <span class="sn-mono">{stats.solved} / {stats.total}</span>
            </div>

            <a class="topic-link all" class:active={!topicObj && !review} href={href(`/trainer/${subject}`)}>
              <span class="dot" class:full={stats.solved === stats.total}></span>
              <span class="t-name">Все темы</span>
              <span class="t-count sn-mono">{stats.total}</span>
            </a>

            {#each info.topicsList as item, i (item.title)}
              {@const ts = topicStats(subject, item.title)}
              <a
                class="topic-link"
                class:active={topicObj?.title === item.title}
                href={href(`/trainer/${subject}/${i}`)}
              >
                <span class="dot" class:full={ts.total > 0 && ts.solved === ts.total}></span>
                <span class="t-name">{item.title}</span>
                <span class="t-count sn-mono">{ts.solved}/{ts.total}</span>
              </a>
            {/each}
          </div>

          {#if stats.wrong > 0}
            <a class="review-card" href={href(`/trainer/${subject}/review`)}>
              <span class="sn-mono">работа над ошибками</span>
              <strong>{stats.wrong} заданий ждут разбора</strong>
              <span class="arrow">→</span>
            </a>
          {/if}

          {#if theoryArticle}
            <a class="theory-card" href={href(`/theory/${theoryArticle.subject}/${theoryArticle.slug}`)}>
              <span class="sn-mono">теория по теме</span>
              <strong>{theoryArticle.title}</strong>
              <span class="t-meta">{theoryArticle.read} · разбор и задача →</span>
            </a>
          {/if}

          <div class="coach">
            <div class="coach-art">
              <Character pose="think" height={124} animated={false} label="Персонаж Соткино задумался" />
            </div>
            <p>{coachLine}</p>
          </div>
        </aside>
      </div>
    </section>
  {:else}
    <section class="workspace">
      <div class="sn-container landing">
        {#if overall.attempts > 0}
          <a class="continue" href={href(nextHref)}>
            <div class="continue-copy">
              <span class="sn-mono">продолжить с того же места</span>
              <strong>{nextSubject} · {next.topic}</strong>
              <p>{next.number} · {next.minutes} мин · прогресс банка {overall.percent}%</p>
            </div>
            <span class="continue-arrow" aria-hidden="true">→</span>
          </a>
        {/if}

        <div class="subject-cards">
          {#each SUBJECTS as item, i (item.id)}
            {@const st = subjectStats(item.id)}
            <a class="subject-card" href={href(`/trainer/${item.id}`)}>
              <div class="sc-top">
                <span class="sc-num sn-mono">0{i + 1}</span>
                <Ring value={st.percent} size={52} stroke={3.5} />
              </div>
              <h2>{item.name}</h2>
              <p>{item.tagline}</p>
              <div class="track"><span style:width="{st.percent}%"></span></div>
              <div class="sc-foot">
                <span class="sn-mono">{st.solved} / {st.total} заданий</span>
                <span class="go" aria-hidden="true">→</span>
              </div>
            </a>
          {/each}
        </div>

        {#if allWrong.length > 0}
          <a class="review-strip" href={href(`/trainer/${progress.lastSubject}/review`)}>
            <span class="sn-mono">ошибки</span>
            <strong>{allWrong.length} заданий, где ты ошибался</strong>
            <span class="sn-mono">перерешать →</span>
          </a>
        {/if}

        <div class="how">
          <div>
            <span class="sn-mono">01</span>
            <h3>Выбери предмет</h3>
            <p>Три банка заданий: математика, физика, информатика.</p>
          </div>
          <div>
            <span class="sn-mono">02</span>
            <h3>Решай по темам</h3>
            <p>Сначала теория и подсказка, потом разбор каждого ответа.</p>
          </div>
          <div>
            <span class="sn-mono">03</span>
            <h3>Возвращайся к ошибкам</h3>
            <p>Тренажёр сам собирает задания, где ты споткнулся.</p>
          </div>
        </div>
      </div>
    </section>
  {/if}
</div>

<style>
  .page {
    padding-bottom: 30px;
  }

  .top {
    padding: 28px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .head,
  .head-row {
    margin-top: 18px;
  }

  .head-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 18px;
  }

  h1 {
    margin-top: 8px;
    font-size: clamp(32px, 4.5vw, 56px);
    line-height: 1.03;
  }

  .sub {
    max-width: 62ch;
    margin-top: 8px;
    font-size: var(--sn-text);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .all-link {
    flex: none;
    padding-bottom: 3px;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.06em;
    color: var(--sn-orange-ink);
    text-transform: uppercase;
  }

  .all-link:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    margin-top: 16px;
    overflow-x: auto;
  }

  .tab {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 44px;
    padding: 8px 13px;
    border-bottom: 2px solid transparent;
    color: var(--sn-muted);
    font-size: var(--sn-text);
    white-space: nowrap;
  }

  .tab .sn-mono {
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .tab:hover {
    color: var(--sn-ink);
  }

  .tab.active {
    border-color: var(--sn-orange);
    color: var(--sn-ink);
  }

  .tab.active .sn-mono {
    color: var(--sn-orange-ink);
  }

  .workspace {
    padding: 24px 0 30px;
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 24px;
    align-items: start;
  }

  .main {
    min-width: 0;
  }

  .main-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;
    color: var(--sn-dim);
  }

  .main-bar .sn-mono {
    font-size: var(--sn-small);
  }

  .main-bar .dim {
    color: var(--sn-dim);
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .side-card {
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .side-card h2 {
    font-family: var(--sn-body);
    font-size: 15px;
    font-weight: 650;
    letter-spacing: -0.02em;
  }

  .side-card .between .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .topic-link {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 2px;
    padding: 6px 6px 6px 0;
    border-bottom: 1px dashed var(--sn-grid);
    color: var(--sn-muted);
    font-size: 12.5px;
    line-height: 1.35;
  }

  .topic-link:last-child {
    border-bottom: 0;
  }

  .topic-link:hover {
    color: var(--sn-ink);
  }

  .topic-link.active {
    color: var(--sn-ink);
    font-weight: 600;
  }

  .topic-link.all {
    margin-top: 10px;
    border-bottom-style: solid;
  }

  .dot {
    width: 7px;
    height: 7px;
    flex: none;
    border: 1px solid var(--sn-grid-strong);
    border-radius: 50%;
  }

  .dot.full {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
  }

  .t-name {
    flex: 1;
    min-width: 0;
  }

  .t-count {
    flex: none;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .review-card {
    position: relative;
    display: block;
    padding: 15px;
    border: 1px solid var(--sn-orange);
    background: var(--sn-orange-soft);
  }

  .review-card .sn-mono {
    display: block;
    margin-bottom: 4px;
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
  }

  .review-card strong {
    display: block;
    max-width: 22ch;
    font-size: 13px;
    line-height: 1.35;
  }

  .review-card .arrow {
    position: absolute;
    top: 13px;
    right: 13px;
    color: var(--sn-orange-ink);
  }

  .theory-card {
    display: block;
    padding: 15px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    transition: border-color 0.2s;
  }

  .theory-card:hover {
    border-color: var(--sn-ink);
  }

  .theory-card .sn-mono {
    display: block;
    margin-bottom: 4px;
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
  }

  .theory-card strong {
    display: block;
    max-width: 24ch;
    font-size: 13px;
    line-height: 1.35;
  }

  .theory-card .t-meta {
    display: block;
    margin-top: 5px;
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
  }

  .coach {
    padding: 14px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
  }

  .coach-art {
    display: flex;
    justify-content: center;
    align-items: flex-end;
    height: 132px;
    overflow: hidden;
  }

  .coach p {
    margin-top: 8px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .landing {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .continue {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 18px 20px;
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.45) 1px, transparent 1px) 0 0 / 100% 28px,
      var(--sn-white);
  }

  .continue .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .continue strong {
    display: block;
    margin: 6px 0 4px;
    font-size: clamp(18px, 2vw, 24px);
    letter-spacing: -0.03em;
  }

  .continue p {
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .continue-arrow {
    font-size: 28px;
    transition: transform 0.25s var(--sn-ease);
  }

  .continue:hover .continue-arrow {
    transform: translateX(5px);
  }

  .subject-cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .subject-card {
    display: flex;
    flex-direction: column;
    padding: 18px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    transition: border-color 0.2s, background 0.2s;
  }

  .subject-card:hover {
    border-color: var(--sn-ink);
    background: var(--sn-paper);
  }

  .sc-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  .sc-num {
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .subject-card h2 {
    margin-top: 14px;
    font-size: 22px;
  }

  .subject-card p {
    flex: 1;
    margin: 6px 0 14px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .track {
    height: 2px;
    background: var(--sn-grid);
  }

  .track span {
    display: block;
    height: 100%;
    background: var(--sn-orange);
    transition: width 0.5s var(--sn-ease);
  }

  .sc-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: 9px;
  }

  .sc-foot .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .go {
    color: var(--sn-orange-ink);
    transition: transform 0.25s var(--sn-ease);
  }

  .subject-card:hover .go {
    transform: translateX(4px);
  }

  .review-strip {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border: 1px solid var(--sn-orange);
    background: var(--sn-orange-soft);
  }

  .review-strip .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
  }

  .review-strip strong {
    flex: 1;
    font-size: 13px;
    font-weight: 600;
  }

  .how {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-top: 4px;
  }

  .how > div {
    padding: 16px;
    border-top: 1px solid var(--sn-grid-strong);
  }

  .how .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
  }

  .how h3 {
    margin: 8px 0 4px;
    font-size: 16px;
  }

  .how p {
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  @media (max-width: 1000px) {
    .grid {
      grid-template-columns: 1fr;
    }

    .side {
      position: static;
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: start;
    }

    .side-card {
      grid-row: span 2;
    }
  }

  @media (max-width: 760px) {
    .subject-cards,
    .how {
      grid-template-columns: 1fr;
    }

    .side {
      grid-template-columns: 1fr;
    }

    .side-card {
      grid-row: auto;
    }

    .head-row {
      flex-direction: column;
      align-items: flex-start;
    }

    .main-bar {
      flex-wrap: wrap;
    }
  }
</style>
