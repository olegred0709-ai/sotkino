<script lang="ts">
  import { subjectById, type Subject, type SubjectId } from '../lib/data';
  import { subjectStats, topicStats, nextTopic, progress, newVariantNumber } from '../lib/learning/progress.svelte';
  import { SUBJECT_TASK_COUNT } from '../lib/learning/tasks';
  import { href, navigate } from '../lib/router.svelte';
  import Button from '../lib/new/Button.svelte';
  import Ring from '../lib/new/Ring.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import SceneMotionToggle from '../lib/new/SceneMotionToggle.svelte';
  import SubjectScene from '../lib/new/SubjectScene.svelte';

  let { id }: { id: SubjectId } = $props();

  const subject = $derived(subjectById(id) as Subject);
  const stats = $derived(subjectStats(id));
  const goal = $derived(nextTopic(id));
  const goalStats = $derived(goal ? topicStats(id, goal.title) : null);
  const startHref = $derived(goal ? `/trainer/${id}/${subject.topicsList.indexOf(goal)}` : `/trainer/${id}`);

  const modules = $derived([...new Set(subject.topicsList.map((topic) => topic.module))]);

  function openVariant(): void {
    const number = progress.variant || newVariantNumber();
    navigate(`/variant/${number}/${id}`);
  }
</script>

<svelte:head>
  <title>{subject.name} — Соткино</title>
  <meta name="description" content={`Подготовка к ЕГЭ по предмету «${subject.name}»: темы, вебинары, домашние задания и банк задач.`} />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs items={[{ label: 'Главная', href: href('/') }, { label: subject.name }]} />

      <div class="hero-grid">
        <div class="copy">
          <p class="sn-label">{subject.exam}</p>
          <h1>{subject.name}</h1>
          <p class="lead">{subject.tagline}</p>
          <p class="sub">{subject.description}</p>

          <div class="actions">
            <Button arrow onclick={() => navigate(startHref)}>
              {stats.solved > 0 ? 'Продолжить' : 'Начать'}
            </Button>
            <Button variant="ghost" onclick={() => navigate(`/bank/${id}`)}>Банк задач</Button>
          </div>

          <div class="stats">
            <div><strong>{subject.topicsList.length}</strong><span>тем</span></div>
            <div><strong>{SUBJECT_TASK_COUNT[id]}</strong><span>задач</span></div>
            <div><strong>{stats.solved}</strong><span>решено</span></div>
            <div><strong>{stats.accuracy > 0 ? `${stats.accuracy}%` : '—'}</strong><span>точность</span></div>
          </div>
        </div>

        <div class="art">
          <div class="frame">
            <SubjectScene {id} label={`Иллюстрация: ${subject.name}`} />
          </div>
          <div class="art-foot">
            <Ring value={stats.percent} size={44} />
            <span>Программа освоена на {stats.percent}%</span>
            <SceneMotionToggle />
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="program">
    <div class="sn-container">
      <div class="section-head">
        <div>
          <p class="sn-label">программа</p>
          <h2>Темы</h2>
        </div>
        <p>Откройте папку темы: внутри вебинары и домашние задания. Прогресс сохраняется сам.</p>
      </div>

      {#each modules as module (module)}
        <div class="module">
          <div class="module-head">
            <h3>{module}</h3>
            <span class="sn-mono">
              {subject.topicsList.filter((topic) => topic.module === module).length} тем
            </span>
          </div>

          <div class="folders">
            {#each subject.topicsList as topic, index (topic.title)}
              {#if topic.module === module}
                {@const ts = topicStats(id, topic.title)}
                <a class="folder" href={href(`/topic/${id}/${index}`)}>
                  <span class="folder-top">
                    <span class="folder-no">{String(index + 1).padStart(2, '0')}</span>
                    <Ring value={ts.percent} size={30} color={ts.total > 0 && ts.solved === ts.total ? 'var(--sn-ink)' : 'var(--sn-orange)'} />
                  </span>
                  <strong>{topic.title}</strong>
                  <span class="folder-meta">
                    {ts.solved} / {ts.total} задач · {topic.theory} мин
                  </span>
                  <span class="folder-go">Открыть →</span>
                </a>
              {/if}
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </section>

  <section class="exam">
    <div class="sn-container">
      <div class="exam-band">
        <div class="exam-copy">
          <p class="sn-label">пробник</p>
          <h2>Пробный экзамен</h2>
          <p>Полный вариант с таймером и разбором. Проверьте себя до настоящего экзамена.</p>
        </div>
        <button type="button" class="exam-btn" onclick={openVariant}>
          <span>Начать пробный экзамен</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  </section>

  <section class="plan">
    <div class="sn-container plan-grid">
      <div class="plan-card">
        <p class="sn-label">ваш план</p>
        <h3>{goal ? goal.title : 'Всё закрыто'}</h3>
        <p>{goalStats ? `${goalStats.solved} из ${goalStats.total} задач решено` : 'Можно переходить к пробнику'}</p>
        <Button size="sm" arrow onclick={() => navigate(startHref)}>Продолжить</Button>
      </div>

      <a class="plan-card link" href={href(`/bank/${id}`)}>
        <p class="sn-label">банк задач</p>
        <h3>Все номера ЕГЭ</h3>
        <p>Каждая задача с кодом, ответом, решением и аналогичными задачами.</p>
        <span class="go">Открыть банк →</span>
      </a>

      <a class="plan-card link" href={href(`/notes/${id}`)}>
        <p class="sn-label">конспекты</p>
        <h3>Шпаргалки</h3>
        <p>Формулы и схемы, которые можно сохранить и повторять перед экзаменом.</p>
        <span class="go">Смотреть →</span>
      </a>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: clamp(40px, 6vw, 72px);
  }

  .hero {
    padding: 18px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
    gap: clamp(24px, 4vw, 64px);
    align-items: center;
    padding: clamp(24px, 3.4vw, 40px) 0 clamp(26px, 3.4vw, 42px);
  }

  h1 {
    margin: 10px 0 12px;
    font-size: clamp(44px, 6vw, 82px);
    line-height: 1.02;
    letter-spacing: -0.06em;
  }

  .lead {
    max-width: 22ch;
    font-size: clamp(18px, 2vw, 24px);
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -0.03em;
    color: var(--sn-orange-ink);
  }

  .sub {
    max-width: 52ch;
    margin-top: 12px;
    color: var(--sn-muted);
    font-size: clamp(14px, 1.4vw, 16px);
    line-height: 1.55;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
  }

  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0;
    margin-top: 28px;
    padding-top: 18px;
    border-top: 1px solid var(--sn-grid);
  }

  .stats div {
    padding: 0 22px;
    border-left: 1px solid var(--sn-grid);
  }

  .stats div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .stats strong {
    display: block;
    font-family: var(--sn-display);
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  .stats span {
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .art {
    width: 100%;
    justify-self: end;
  }

  .frame {
    height: clamp(260px, 30vw, 430px);
    margin-bottom: 6px;
  }

  .art :global(svg) {
    width: 100%;
    height: 100%;
  }

  .art-foot {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--sn-grid);
    font-size: 12px;
    color: var(--sn-dim);
  }

  .art-foot :global(.motion-toggle) {
    margin-left: auto;
  }

  .program {
    padding: clamp(40px, 6vw, 72px) 0;
  }

  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 26px;
  }

  .section-head h2 {
    margin-top: 6px;
    font-size: clamp(30px, 4vw, 50px);
  }

  .section-head p {
    max-width: 44ch;
    color: var(--sn-muted);
    font-size: 14px;
    line-height: 1.55;
  }

  .module + .module {
    margin-top: 34px;
  }

  .module-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--sn-grid-strong);
  }

  .module-head h3 {
    font-size: 15px;
    font-weight: 700;
    letter-spacing: -0.02em;
    text-transform: uppercase;
  }

  .module-head .sn-mono {
    color: var(--sn-dim);
  }

  .folders {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .folder {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition: border-color 0.2s, transform 0.2s var(--sn-ease);
  }

  .folder:hover {
    border-color: var(--sn-orange-ink);
    transform: translateY(-1px);
  }

  .folder-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .folder-no {
    font-family: var(--sn-mono);
    font-size: 11px;
    color: var(--sn-dim);
  }

  .folder strong {
    font-size: 16px;
    line-height: 1.25;
    letter-spacing: -0.02em;
  }

  .folder-meta {
    font-family: var(--sn-mono);
    font-size: 11px;
    color: var(--sn-dim);
  }

  .folder-go {
    margin-top: 8px;
    font-size: 12px;
    font-weight: 600;
    color: var(--sn-orange-ink);
  }

  .exam {
    padding-bottom: clamp(40px, 6vw, 72px);
  }

  .exam-band {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32px;
    padding: clamp(24px, 3.6vw, 44px);
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.4) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
  }

  .exam-copy h2 {
    margin: 8px 0;
    font-size: clamp(28px, 3.6vw, 44px);
  }

  .exam-copy p {
    max-width: 44ch;
    color: var(--sn-muted);
    font-size: 14px;
    line-height: 1.5;
  }

  .exam-btn {
    display: flex;
    align-items: center;
    gap: 28px;
    padding: clamp(20px, 2.6vw, 30px) clamp(24px, 3vw, 40px);
    border: 0;
    background: var(--sn-orange);
    color: #fff;
    font-family: var(--sn-display);
    font-size: clamp(18px, 2vw, 24px);
    font-weight: 800;
    letter-spacing: -0.02em;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s var(--sn-ease);
  }

  .exam-btn:hover {
    background: var(--sn-orange-ink);
    transform: translateY(-2px);
  }

  .plan-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .plan-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 20px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    color: var(--sn-ink);
  }

  .plan-card h3 {
    font-size: 19px;
    letter-spacing: -0.03em;
  }

  .plan-card p:not(.sn-label) {
    color: var(--sn-muted);
    font-size: 13px;
    line-height: 1.5;
  }

  .plan-card :global(.sn-btn) {
    align-self: flex-start;
    margin-top: 10px;
  }

  .link {
    transition: border-color 0.2s;
  }

  .link:hover {
    border-color: var(--sn-orange-ink);
  }

  .go {
    margin-top: auto;
    padding-top: 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--sn-orange-ink);
  }

  @media (max-width: 1000px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .folders {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .plan-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 760px) {
    .folders {
      grid-template-columns: 1fr;
    }

    .section-head {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .exam-band {
      flex-direction: column;
      align-items: flex-start;
    }

    .exam-btn {
      width: 100%;
      justify-content: space-between;
    }
  }
</style>
