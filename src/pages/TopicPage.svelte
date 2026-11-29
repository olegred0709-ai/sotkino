<script lang="ts">
  import { subjectById, type Subject, type SubjectId } from '../lib/data';
  import { articlesBySubject } from '../lib/learning/theory';
  import { tasksByTopic } from '../lib/learning/tasks';
  import { topicStats } from '../lib/learning/progress.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import SubjectScene from '../lib/new/SubjectScene.svelte';
  import { href, navigate } from '../lib/router.svelte';

  let { id, index }: { id: SubjectId; index: number } = $props();

  const subject = $derived(subjectById(id) as Subject);
  const topic = $derived(subject.topicsList[index]);
  const stats = $derived(topic ? topicStats(id, topic.title) : { solved: 0, total: 0, percent: 0 });

  const webinars = $derived(
    topic ? articlesBySubject(id).filter((article) => article.taskTopic === topic.title) : [],
  );
  const homework = $derived(topic ? tasksByTopic(id, topic.title) : []);

  const title = $derived(topic?.title ?? 'Тема не найдена');
</script>

<svelte:head>
  <title>{title} — {subject.name} — Соткино</title>
</svelte:head>

{#if !topic}
  <section class="empty sn-container">
    <h1>Такой темы нет</h1>
    <p>Вернитесь к программе предмета и выберите тему из списка.</p>
    <Button onclick={() => navigate(`/${id}`)}>К программе</Button>
  </section>
{:else}
  <div class="page">
    <section class="head">
      <div class="sn-container">
        <Crumbs
          items={[
            { label: 'Главная', href: href('/') },
            { label: subject.name, href: href(`/${id}`) },
            { label: topic.title },
          ]}
        />

        <div class="head-grid">
          <div>
            <p class="sn-label">{topic.module} · {topic.level}</p>
            <h1>{topic.title}</h1>
            <p class="lead">
              Короткая теория, затем домашка. Прогресс сохраняется автоматически — можно
              вернуться в любой момент.
            </p>
            <div class="actions">
              <Button arrow onclick={() => navigate(`/trainer/${id}/${index}`)}>
                {stats.solved > 0 ? 'Продолжить домашку' : 'Начать домашку'}
              </Button>
              <Button variant="ghost" onclick={() => navigate(`/bank/${id}`)}>Банк задач</Button>
            </div>
          </div>

          <div class="art">
            <SubjectScene {id} label={`Иллюстрация: ${subject.name}`} />
          </div>
        </div>

        <div class="facts">
          <div><strong>{webinars.length}</strong><span>вебинара</span></div>
          <div><strong>{homework.length}</strong><span>задач в домашке</span></div>
          <div><strong>{topic.theory} мин</strong><span>теории</span></div>
          <div><strong>{stats.solved}/{stats.total}</strong><span>решено</span></div>
        </div>
      </div>
    </section>

    <section class="content">
      <div class="sn-container content-grid">
        <div class="block">
          <div class="block-head">
            <h2>Вебинары</h2>
            <span class="sn-mono">{webinars.length}</span>
          </div>

          {#if webinars.length === 0}
            <p class="empty-note">Вебинар по этой теме ещё готовится. Пока можно открыть домашки — теория есть в разборе каждой задачи.</p>
          {:else}
            <div class="webinars">
              {#each webinars as article (article.slug)}
                <a class="webinar" href={href(`/theory/${article.subject}/${article.slug}`)}>
                  <span class="play" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M9 7.5v9l7.5-4.5z" fill="currentColor" />
                    </svg>
                  </span>
                  <span class="webinar-body">
                    <span class="sn-mono">вебинар · {article.read}</span>
                    <strong>{article.title}</strong>
                    <span class="webinar-intro">{article.intro}</span>
                  </span>
                  <span class="chev" aria-hidden="true">→</span>
                </a>
              {/each}
            </div>
          {/if}
        </div>

        <div class="block">
          <div class="block-head">
            <h2>Домашка</h2>
            <span class="sn-mono">{stats.solved} / {stats.total}</span>
          </div>

          {#if homework.length === 0}
            <p class="empty-note">Задачи появятся вместе с вебинаром.</p>
          {:else}
            <ul class="hw">
              {#each homework as task, i (task.id)}
                <li>
                  <a href={href(`/bank/${id}`)}>
                    <span class="hw-no">{String(i + 1).padStart(2, '0')}</span>
                    <span class="hw-text">{task.question}</span>
                    <span class="hw-min">{task.minutes} мин</span>
                  </a>
                </li>
              {/each}
            </ul>
            <Button size="sm" variant="ghost" arrow onclick={() => navigate(`/trainer/${id}/${index}`)}>
              Решить в тренажёре
            </Button>
          {/if}
        </div>
      </div>
    </section>
  </div>
{/if}

<style>
  .page {
    padding-bottom: clamp(40px, 6vw, 72px);
  }

  .head {
    padding: 22px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .head-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 420px);
    align-items: center;
    gap: clamp(24px, 4vw, 64px);
    padding: clamp(26px, 4vw, 44px) 0 clamp(26px, 4vw, 40px);
  }

  h1 {
    margin: 12px 0 14px;
    font-size: clamp(38px, 5.4vw, 68px);
    line-height: 1.04;
    letter-spacing: -0.055em;
  }

  .lead {
    max-width: 46ch;
    color: var(--sn-muted);
    font-size: clamp(15px, 1.5vw, 18px);
    line-height: 1.55;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 22px;
  }

  .art {
    justify-self: end;
    width: 100%;
    max-width: 420px;
  }

  .facts {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-top: 1px solid var(--sn-grid);
  }

  .facts div {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 14px 20px;
    border-left: 1px solid var(--sn-grid);
  }

  .facts div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .facts strong {
    font-family: var(--sn-display);
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  .facts span {
    font-family: var(--sn-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .content {
    padding-top: clamp(32px, 5vw, 56px);
  }

  .content-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    gap: clamp(24px, 4vw, 56px);
    align-items: start;
  }

  .block-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--sn-grid-strong);
  }

  .block-head h2 {
    font-size: clamp(22px, 2.4vw, 30px);
  }

  .block-head .sn-mono {
    color: var(--sn-dim);
  }

  .webinars {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .webinar {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 16px 18px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition: border-color 0.2s, transform 0.2s var(--sn-ease);
  }

  .webinar:hover {
    border-color: var(--sn-orange-ink);
    transform: translateY(-1px);
  }

  .play {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    flex: none;
    border: 1px solid var(--sn-ink);
    border-radius: 50%;
    color: var(--sn-ink);
  }

  .webinar-body {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .webinar-body .sn-mono {
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .webinar-body strong {
    font-size: 16px;
    letter-spacing: -0.02em;
  }

  .webinar-intro {
    color: var(--sn-muted);
    font-size: 13px;
    line-height: 1.45;
  }

  .chev {
    margin-left: auto;
    color: var(--sn-dim);
  }

  .hw {
    margin: 0 0 16px;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--sn-grid);
  }

  .hw li {
    border-bottom: 1px solid var(--sn-grid);
  }

  .hw a {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 10px;
    padding: 12px 2px;
    color: var(--sn-ink);
  }

  .hw a:hover .hw-text {
    color: var(--sn-orange-ink);
  }

  .hw-no {
    font-family: var(--sn-mono);
    font-size: 12px;
    color: var(--sn-dim);
  }

  .hw-text {
    font-size: 14px;
    line-height: 1.4;
    transition: color 0.2s;
  }

  .hw-min {
    font-family: var(--sn-mono);
    font-size: 11px;
    color: var(--sn-dim);
    white-space: nowrap;
  }

  .empty-note {
    padding: 14px 0;
    color: var(--sn-muted);
    font-size: 14px;
    line-height: 1.5;
  }

  .empty {
    padding: 80px 0;
    text-align: center;
  }

  @media (max-width: 900px) {
    .head-grid,
    .content-grid {
      grid-template-columns: 1fr;
    }

    .art {
      justify-self: start;
      max-width: 360px;
    }
  }

  @media (max-width: 640px) {
    .facts {
      grid-template-columns: 1fr 1fr;
    }

    .facts div:nth-child(3) {
      padding-left: 0;
      border-left: 0;
    }
  }
</style>
