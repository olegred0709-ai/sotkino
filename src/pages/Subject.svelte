<script lang="ts">
  import { subjectById, type Subject, type SubjectId } from '../lib/data';
  import {
    subjectStats,
    topicStats,
    wrongTasks,
    nextTopic,
    progress,
    newVariantNumber,
  } from '../lib/learning/progress.svelte';
  import { SUBJECT_TASK_COUNT } from '../lib/learning/tasks';
  import { href, navigate } from '../lib/router.svelte';
  import Button from '../lib/new/Button.svelte';
  import Ring from '../lib/new/Ring.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import SceneMotionToggle from '../lib/new/SceneMotionToggle.svelte';
  import SubjectScene from '../lib/new/SubjectScene.svelte';
  import Icon from '../lib/components/Icon.svelte';

  let { id }: { id: SubjectId } = $props();

  const subject = $derived(subjectById(id) as Subject);
  let filter = $state('Все');
  const modules = $derived(['Все', ...new Set(subject.topicsList.map((t) => t.module))]);
  const topics = $derived(
    filter === 'Все' ? subject.topicsList : subject.topicsList.filter((t) => t.module === filter),
  );
  const stats = $derived(subjectStats(id));
  const goal = $derived(nextTopic(id));
  const wrong = $derived(wrongTasks(id).length);
  const done = $derived(
    subject.topicsList.filter((topic) => {
      const t = topicStats(id, topic.title);
      return t.total > 0 && t.solved === t.total;
    }).length,
  );
  const avgProgress = $derived(stats.percent);
  const startHref = $derived(
    goal ? `/trainer/${id}/${subject.topicsList.indexOf(goal)}` : `/trainer/${id}`,
  );
  const goalStats = $derived(goal ? topicStats(id, goal.title) : null);

  const formulas: Record<string, string[]> = {
    math: ['sin²α + cos²α = 1', 'logₐ(xy) = logₐx + logₐy', 'x = (−b ± √D) / 2a', 'S = ½ab·sin γ'],
    physics: ['F = ma', 'p = mv', 'U = IR', 'E = mc²', 'S = v₀t + at²/2'],
    cs: ['N = 2ⁱ', 'O(n log n)', 'A ∧ B = ¬(¬A ∨ ¬B)', 'F(n) = F(n−1) + F(n−2)'],
  };

  let copiedFormula = $state('');

  function copyFormula(value: string): void {
    void navigator.clipboard?.writeText(value).catch(() => undefined);
    copiedFormula = value;
    window.setTimeout(() => (copiedFormula = ''), 1400);
  }

  function openVariant(): void {
    const number = progress.variant || newVariantNumber();
    navigate(`/variant/${number}/${id}`);
  }
</script>

<svelte:head>
  <title>{subject.name} — Соткино</title>
  <meta name="description" content={`Бесплатная подготовка к ЕГЭ по предмету «${subject.name}»: ${subject.topics}, теория и тренажёр.`} />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs items={[{ label: 'Главная', href: href('/') }, { label: subject.name }]} />

      <div class="hero-grid">
        <div class="copy">
          <p class="sn-label">{subject.exam}</p>
          <h1>{subject.name}</h1>
          <p class="tagline">{subject.tagline}</p>
          <p class="lead">{subject.description}</p>

          <div class="actions">
            <Button arrow onclick={() => navigate(startHref)}>
              {stats.solved > 0 ? 'Продолжить подготовку' : 'Начать подготовку'}
            </Button>
            <Button variant="ghost" onclick={() => navigate(`/theory/${id}`)}>Смотреть теорию</Button>
            <Button variant="ghost" onclick={() => navigate(`/notes/${id}`)}>Конспекты</Button>
          </div>

          <div class="stats">
            <div><strong>{SUBJECT_TASK_COUNT[id]}</strong><span>заданий</span></div>
            <div><strong>{subject.topicsList.length}</strong><span>тем</span></div>
            <div><strong>{stats.solved}</strong><span>решено</span></div>
            <div><strong>{stats.accuracy > 0 ? `${stats.accuracy}%` : '—'}</strong><span>точность</span></div>
          </div>
        </div>

        <div class="art">
          <div class="graphic-wrap">
            <SubjectScene {id} label={`Иллюстрация: ${subject.name}`} />
          </div>
          <div class="art-foot">
            <Ring value={avgProgress} size={58} />
            <div>
              <strong>Программа освоена на {avgProgress}%</strong>
              <p>{done} из {subject.topicsList.length} тем закрыто полностью</p>
            </div>
            <SceneMotionToggle />
          </div>
        </div>
      </div>

      <div class="strip">
        <div><span class="sn-mono">до экзамена</span><strong>{subject.days} дней</strong></div>
        <div><span class="sn-mono">в день</span><strong>~45 минут</strong></div>
        <div><span class="sn-mono">темп</span><strong>1 тема / 2 дня</strong></div>
        <div><span class="sn-mono">следующая цель</span><strong>{goal ? goal.title : 'всё закрыто'}</strong></div>
      </div>
    </div>
  </section>

  <section class="topics" id="topics">
    <div class="sn-container">
      <div class="section-head">
        <div>
          <span class="sn-label">Программа</span>
          <h2>Темы и прогресс</h2>
        </div>
        <p>Начните с того, что западает, или идите по порядку. Прогресс сохраняется автоматически.</p>
      </div>

      <div class="filters" role="group" aria-label="Фильтр по модулям">
        {#each modules as module (module)}
          <button class="chip" class:active={filter === module} aria-pressed={filter === module} onclick={() => (filter = module)}>
            {module}
            {#if module !== 'Все'}<span>{subject.topicsList.filter((t) => t.module === module).length}</span>{/if}
          </button>
        {/each}
        <span class="shown sn-mono">показано {topics.length}</span>
      </div>

      <div class="layout">
        <div class="topic-list">
          {#each topics as topic (topic.title)}
            {@const ts = topicStats(id, topic.title)}
            {@const index = subject.topicsList.indexOf(topic)}
            <a class="topic" href={href(`/trainer/${id}/${index}`)}>
              <Ring value={ts.percent} size={48} color={ts.total > 0 && ts.solved === ts.total ? 'var(--sn-ink)' : 'var(--sn-orange)'} />
              <div class="topic-main">
                <div class="topic-top">
                  <span class="sn-mono">{topic.module}</span>
                  <span class="level" class:hard={topic.level === 'Профи'}>{topic.level}</span>
                </div>
                <h3>{topic.title}</h3>
                <div class="topic-meta">
                  <span>{ts.solved} из {ts.total} решено</span>
                  <span>{topic.theory} мин теории</span>
                  <span class="status">
                    {ts.total > 0 && ts.solved === ts.total ? 'закрыто' : ts.solved > 0 ? 'в процессе' : 'не начато'}
                  </span>
                </div>
              </div>
              <span class="topic-arrow" aria-hidden="true">→</span>
            </a>
          {/each}
        </div>

        <aside class="side">
          <div class="side-card plan-card">
            <div class="between">
              <h3>Твой план</h3>
              <span class="sn-mono">{stats.solved} / {stats.total}</span>
            </div>
            <div class="plan">
              <a class="plan-row" href={href(startHref)}>
                <span class="check">→</span>
                <div>
                  <strong>{goal ? `Продолжить: ${goal.title}` : 'Повторить пройденное'}</strong>
                  <span>{goalStats ? `${goalStats.solved} из ${goalStats.total} задач` : 'всё решено'}</span>
                </div>
              </a>
              <a class="plan-row" href={href(`/trainer/${id}/review`)}>
                <span class="check">{wrong === 0 ? '✓' : '!'}</span>
                <div>
                  <strong>Работа над ошибками</strong>
                  <span>{wrong === 0 ? 'ошибок пока нет' : `${wrong} заданий ждут разбора`}</span>
                </div>
              </a>
              <a class="plan-row" href={href(`/notes/${id}`)}>
                <span class="check">·</span>
                <div>
                  <strong>Конспекты и шпаргалки</strong>
                  <span>Формулы · 8 минут</span>
                </div>
              </a>
              <button class="plan-row" type="button" onclick={openVariant}>
                <span class="check">·</span>
                <div>
                  <strong>Мини-пробник</strong>
                  <span>8 заданий · 30 минут</span>
                </div>
              </button>
            </div>
            <Button size="sm" arrow onclick={() => navigate(startHref)}>Продолжить план</Button>
          </div>

          <div class="side-card exam-card">
            <span class="sn-label">Пробник</span>
            <h3>Проверьте себя<br />на мини-варианте</h3>
            <p>8 заданий с таймером, без подсказок. Разбор и результат — сразу после.</p>
            <div class="exam-meta">
              <span>30 мин</span>
              <span>8 заданий</span>
            </div>
            <Button size="sm" variant="ghost" onclick={openVariant}>Открыть вариант</Button>
          </div>

          <div class="side-card tip">
            <span class="sn-mono">лайфхак</span>
            <p>После ошибки не переходите сразу дальше. Закройте разбор и решите похожую задачу — так навык закрепляется.</p>
          </div>
        </aside>
      </div>
    </div>
  </section>

  <section class="formula-section">
    <div class="sn-container">
      <div class="formula-panel">
        <div class="formula-copy">
          <span class="sn-label">Шпаргалка</span>
          <h2>Формулы, которые<br />точно пригодятся</h2>
          <p>Собрали главное в одном месте. Можно сохранить и повторять перед экзаменом.</p>
          <Button size="sm" variant="ghost" onclick={() => navigate(`/notes/${id}`)}>Открыть конспекты</Button>
        </div>
        <div class="formula-list">
          {#each formulas[id] as formula, i (formula)}
            <button
              class="formula-row"
              type="button"
              onclick={() => copyFormula(formula)}
              aria-label={copiedFormula === formula ? `Формула скопирована: ${formula}` : `Скопировать формулу: ${formula}`}
            >
              <span class="mono">{formula}</span>
              <span class="formula-actions">
                <span class="sn-mono">0{i + 1}</span>
                <Icon name={copiedFormula === formula ? 'check' : 'copy'} size={14} />
              </span>
            </button>
          {/each}
        </div>
      </div>
    </div>
  </section>

  <section class="cta-section">
    <div class="sn-container">
      <div class="cta">
        <div>
          <span class="sn-label">{subject.name}</span>
          <h2>Готовы начать?</h2>
          <p>Первая тема займёт 15 минут. Дальше — по накатанной.</p>
        </div>
        <Button size="lg" arrow onclick={() => navigate(startHref)}>Поехали</Button>
      </div>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: 20px;
  }

  .hero {
    padding: 28px 0 0;
    border-bottom: 1px solid var(--sn-grid);
    background:
      linear-gradient(rgba(218, 217, 211, 0.5) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
    position: relative;
    overflow: hidden;
  }

  .hero :global(.sn-container) {
    position: relative;
    z-index: 1;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    gap: clamp(28px, 4vw, 64px);
    align-items: center;
    padding: clamp(28px, 4vw, 48px) 0 clamp(30px, 4vw, 48px);
  }

  .copy h1 {
    margin: 14px 0 10px;
    font-size: clamp(44px, 6vw, 76px);
    line-height: 1.08;
    letter-spacing: -0.065em;
  }

  .tagline {
    margin-bottom: 16px;
    font-size: clamp(16px, 1.7vw, 21px);
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.02em;
    color: var(--sn-orange-ink);
  }

  .lead {
    max-width: 540px;
    font-size: 14.5px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 26px;
  }

  .stats {
    display: flex;
    flex-wrap: wrap;
    margin-top: 34px;
    padding-top: 20px;
    border-top: 1px solid var(--sn-grid);
  }

  .stats > div {
    padding: 0 22px;
    border-left: 1px solid var(--sn-grid);
  }

  .stats > div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .stats strong {
    display: block;
    font-family: var(--sn-display);
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }

  .stats span {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .art {
    justify-self: end;
    width: min(100%, 560px);
    border: 1px solid var(--sn-grid);
    border-radius: var(--sn-radius);
    overflow: clip;
    background: var(--sn-white);
  }

  .art-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px 12px;
    padding: 10px 14px;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .graphic-wrap {
    height: 300px;
    padding: 8px 14px;
  }

  .art-foot {
    border-top: 1px solid var(--sn-grid);
    justify-content: flex-start;
  }

  .art-foot strong {
    display: block;
    font-size: 11px;
    font-weight: 600;
  }

  .art-foot p {
    margin-top: 2px;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .art-foot :global(.motion-toggle) {
    margin-left: auto;
  }

  .strip {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    border-top: 1px solid var(--sn-grid);
  }

  .strip div {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 16px 22px;
    border-left: 1px solid var(--sn-grid);
  }

  .strip div:first-child {
    padding-left: 0;
    border-left: 0;
  }

  .strip strong {
    font-size: var(--sn-text);
    font-weight: 600;
  }

  .strip .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .topics {
    padding: clamp(56px, 8vw, 96px) 0;
  }

  .section-head {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    gap: 28px;
    align-items: end;
    margin-bottom: 30px;
  }

  .section-head h2 {
    margin-top: 12px;
    font-size: clamp(36px, 4.4vw, 58px);
  }

  .section-head > p {
    max-width: 390px;
    justify-self: end;
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 22px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    border: 1px solid var(--sn-grid);
    border-radius: 0;
    background: transparent;
    font-size: 11.5px;
    color: var(--sn-muted);
    cursor: pointer;
    transition: all 0.2s;
  }

  .chip span {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .chip:hover {
    border-color: var(--sn-ink);
    color: var(--sn-ink);
  }

  .chip.active {
    background: var(--sn-ink);
    border-color: var(--sn-ink);
    color: var(--sn-paper);
  }

  .chip.active span {
    color: var(--sn-paper);
  }

  .shown {
    margin-left: auto;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .layout {
    display: grid;
    grid-template-columns: 1fr 310px;
    gap: 26px;
    align-items: start;
  }

  .topic-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .topic {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    border: 1px solid var(--sn-grid);
    border-radius: var(--sn-radius);
    background: var(--sn-white);
    color: var(--sn-ink);
    transition:
      background 0.2s,
      border-color 0.2s,
      transform 0.25s var(--sn-ease);
  }

  .topic:hover {
    border-color: var(--sn-orange-ink);
    background: var(--sn-white);
  }

  .topic-main {
    flex: 1;
    min-width: 0;
  }

  .topic-top {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 3px;
  }

  .topic-top .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .level {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .level.hard {
    color: var(--sn-orange-ink);
  }

  .topic h3 {
    margin-bottom: 4px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .topic-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 11px;
    color: var(--sn-dim);
  }

  .status {
    color: var(--sn-orange-ink);
  }

  .topic-arrow {
    font-size: 16px;
    color: var(--sn-dim);
    transition: transform 0.25s var(--sn-ease), color 0.2s;
  }

  .topic:hover .topic-arrow {
    transform: translateX(4px);
    color: var(--sn-orange-ink);
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .side-card {
    padding: 18px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .side-card h3 {
    font-size: 16px;
    letter-spacing: -0.03em;
  }

  .side-card .between .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .plan {
    margin: 14px 0;
  }

  .plan-row {
    display: flex;
    gap: 9px;
    width: 100%;
    padding: 8px 0;
    border: 0;
    border-bottom: 1px dashed var(--sn-grid);
    background: none;
    text-align: left;
    cursor: pointer;
  }

  .plan-row:hover strong {
    color: var(--sn-orange-ink);
  }

  .plan-row strong {
    transition: color 0.2s;
  }

  .plan-row:last-child {
    border-bottom: 0;
  }

  .check {
    display: grid;
    place-items: center;
    width: 17px;
    height: 17px;
    flex: none;
    margin-top: 1px;
    border: 1px solid var(--sn-grid-strong);
    font-size: var(--sn-small);
  }

  .plan-row strong {
    display: block;
    font-size: 12.5px;
    font-weight: 600;
  }

  .plan-row span {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .exam-card h3 {
    margin: 10px 0 8px;
    font-size: 18px;
    line-height: 1.15;
  }

  .exam-card p {
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .exam-meta {
    display: flex;
    gap: 12px;
    margin: 12px 0;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .tip {
    border-left: 2px solid var(--sn-orange);
  }

  .tip p {
    margin-top: 7px;
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .formula-section {
    padding-bottom: clamp(48px, 7vw, 80px);
  }

  .formula-panel {
    display: grid;
    grid-template-columns: 0.8fr 1.2fr;
    gap: clamp(24px, 4vw, 56px);
    align-items: center;
    padding: clamp(24px, 4vw, 44px);
    border: 1px solid var(--sn-ink);
    background: var(--sn-white);
  }

  .formula-copy h2 {
    margin: 12px 0 12px;
    font-size: clamp(26px, 3vw, 40px);
  }

  .formula-copy p {
    margin-bottom: 18px;
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .formula-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .formula-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    width: 100%;
    padding: 12px 14px;
    border: 0;
    border-bottom: 1px solid var(--sn-grid);
    background: none;
    text-align: left;
    cursor: pointer;
    transition: background 0.2s;
  }

  .formula-actions {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex: none;
    color: var(--sn-dim);
  }

  .formula-row:hover .formula-actions {
    color: var(--sn-orange-ink);
  }

  .formula-row:last-child {
    border-bottom: 0;
  }

  .formula-row:hover {
    background: var(--sn-paper);
  }

  .formula-row .mono {
    font-family: var(--sn-mono);
    font-size: var(--sn-text);
    color: var(--sn-ink);
  }

  .formula-row .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .cta-section {
    padding-bottom: clamp(40px, 6vw, 70px);
  }

  .cta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: clamp(24px, 4vw, 44px);
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.4) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
  }

  .cta h2 {
    margin: 12px 0 6px;
    font-size: clamp(30px, 4vw, 48px);
  }

  .cta p {
    font-size: var(--sn-text);
    color: var(--sn-muted);
  }

  @media (max-width: 1000px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .art {
      justify-self: start;
      width: min(100%, 560px);
    }

    .layout {
      grid-template-columns: 1fr;
    }

    .side {
      position: static;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .tip {
      grid-column: 1 / -1;
    }

    .strip {
      grid-template-columns: 1fr 1fr;
    }

    .strip div:nth-child(3) {
      border-left: 0;
      padding-left: 0;
    }
  }

  @media (max-width: 760px) {
    .copy h1 {
      font-size: clamp(36px, 10.5vw, 60px);
    }

    .stats > div {
      padding: 0 14px;
    }

    .stats strong {
      font-size: 18px;
    }

    .section-head {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .section-head > p {
      justify-self: start;
    }

    .graphic-wrap {
      height: 250px;
    }

    .side {
      grid-template-columns: 1fr;
    }

    .formula-panel {
      grid-template-columns: 1fr;
    }

    .cta {
      flex-direction: column;
      align-items: flex-start;
    }

    .topic h3 {
      white-space: normal;
    }
  }

  @media (max-width: 480px) {
    .hero {
      padding-top: 18px;
    }

    .stats {
      gap: 12px 0;
    }

    .stats > div {
      padding: 0 10px;
    }

    .strip {
      grid-template-columns: 1fr;
    }

    .strip div {
      border-left: 0;
      padding-left: 0;
      border-top: 1px solid var(--sn-grid);
    }

    .strip div:first-child {
      border-top: 0;
    }

    .actions {
      flex-direction: column;
    }

    .actions :global(.sn-btn) {
      width: 100%;
    }
  }
</style>
