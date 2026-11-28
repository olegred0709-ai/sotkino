<script lang="ts">
  import { SUBJECTS, subjectById } from '../lib/data';
  import { articlesBySubject } from '../lib/learning/theory';
  import {
    overallStats,
    currentStreak,
    subjectStats,
    recentDays,
    achievements,
    records,
    heatmap,
    nextTask,
    wrongTasks,
    resetProgress,
    formatVariant,
    progress,
  } from '../lib/learning/progress.svelte';
  import Button from '../lib/new/Button.svelte';
  import Ring from '../lib/new/Ring.svelte';
  import Character from '../lib/new/Character.svelte';
  import { href, type SubjectId } from '../lib/router.svelte';

  let { onvariant }: { onvariant: () => void } = $props();

  const today = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' }).format(new Date());

  const overall = $derived(overallStats());
  const streak = $derived(currentStreak());
  const days = $derived(recentDays(7));
  const maxMinutes = $derived(Math.max(1, ...days.map((day) => day.minutes)));
  const weekMinutes = $derived(days.reduce((sum, day) => sum + day.minutes, 0));
  const todayTasks = $derived(days[days.length - 1]?.tasks ?? 0);
  const subjects = $derived(SUBJECTS.map((subject) => ({ ...subject, stats: subjectStats(subject.id) })));
  const next = $derived(nextTask(progress.lastSubject));
  const nextSubject = $derived(subjectById(next.subject));
  const nextHref = $derived(
    nextSubject
      ? `/trainer/${next.subject}/${Math.max(0, nextSubject.topicsList.findIndex((t) => t.title === next.topic))}`
      : `/trainer/${next.subject}`,
  );
  const lastInfo = $derived(subjectById(progress.lastSubject));
  const lastWrong = $derived(wrongTasks(progress.lastSubject));
  const lastArticle = $derived(articlesBySubject(progress.lastSubject)[0]);
  const ach = $derived(achievements());
  const doneAch = $derived(ach.filter((item) => item.done).length);
  const rec = $derived(records());
  const heat = $derived(heatmap(56));

  let confirmReset = $state(false);

  const formatSeconds = (seconds: number): string => {
    if (seconds <= 0) return '0 мин';
    if (seconds < 60) return `${Math.round(seconds)} сек`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} мин`;
    return `${(seconds / 3600).toFixed(1).replace('.', ',')} ч`;
  };

  const variantHref = $derived(
    progress.variant ? `/variant/${progress.variant}/${progress.variantSubject}` : '',
  );

  const subjectHref = (id: SubjectId): string => href(`/${id}`);
</script>

<svelte:head>
  <title>Личный кабинет — Соткино</title>
  <meta name="description" content="Твой прогресс: решённые задания, точность, серия дней, активность и достижения." />
</svelte:head>

<div class="page">
  <section class="top">
    <div class="sn-container">
      <div class="greet">
        <div>
          <span class="date sn-mono">{today}</span>
          <h1>Твой прогресс</h1>
          <p>Данные хранятся в этом браузере. Без регистрации и рекламы.</p>
        </div>
        <Button arrow onclick={() => (location.hash = href(nextHref))}>Продолжить</Button>
      </div>

      {#if overall.attempts === 0}
        <div class="empty-banner">
          <div>
            <span class="sn-mono">пока пусто</span>
            <h2>Первое задание — самый сложный шаг</h2>
            <p>Реши одно задание, и здесь появятся точность, серия дней и достижения.</p>
          </div>
          <div class="empty-actions">
            <Button size="sm" arrow onclick={() => (location.hash = '#/trainer/math')}>Начать с математики</Button>
            <Button size="sm" variant="ghost" onclick={() => (location.hash = '#/theory')}>Сначала теория</Button>
          </div>
        </div>
      {/if}

      <div class="top-grid">
        <div class="hero-card">
          <div class="hero-copy">
            <span class="sn-label">{streak > 0 ? `серия ${streak} дн.` : 'первый день'}</span>
            <h2>Прогресс по банку</h2>
            <p>
              {overall.solved === 0
                ? 'Пока ни одно задание не закрыто. Начни с любой темы — результат появится сразу.'
                : `Закрыто ${overall.solved} из ${overall.total} заданий. ${overall.percent >= 50 ? 'Больше половины уже позади.' : 'Главное — не скорость, а регулярность.'}`}
            </p>
            <div class="goals">
              <div><span class="sn-mono">решено</span><strong>{overall.solved}<small>/{overall.total}</small></strong></div>
              <div><span class="sn-mono">точность</span><strong>{overall.accuracy}<small>%</small></strong></div>
              <div><span class="sn-mono">серия</span><strong>{streak}<small>дн.</small></strong></div>
            </div>
          </div>
          <div class="hero-art">
            <Character pose="point" height={236} animated={false} label="Персонаж Соткино показывает прогресс" />
            <div class="score-ring">
              <Ring value={overall.percent} size={96} stroke={6} />
              <span class="sn-mono">банк</span>
            </div>
          </div>
        </div>

        <div class="today">
          <div class="between">
            <div>
              <h3>План на сегодня</h3>
              <p class="sn-mono">{todayTasks} заданий уже сделано</p>
            </div>
            <Ring value={overall.percent} size={48} stroke={4} />
          </div>

          <div class="today-list">
            <a class="today-row" href={href(nextHref)}>
              <span class="num sn-mono">01</span>
              <div><strong>{overall.attempts === 0 ? 'Начать первую тему' : `Продолжить: ${next.topic}`}</strong><span>{nextSubject?.name} · {next.minutes} мин</span></div>
              <span class="state">→</span>
            </a>

            {#if lastWrong.length > 0}
              <a class="today-row" href={href(`/trainer/${progress.lastSubject}/review`)}>
                <span class="num sn-mono">02</span>
                <div><strong>Разобрать ошибки</strong><span>{lastInfo?.name} · {lastWrong.length} заданий</span></div>
                <span class="state">→</span>
              </a>
            {:else}
              <a class="today-row" href={href(`/trainer/${progress.lastSubject}`)}>
                <span class="num sn-mono">02</span>
                <div><strong>Повторить предмет</strong><span>{lastInfo?.name} · все темы</span></div>
                <span class="state">→</span>
              </a>
            {/if}

            <a class="today-row" href={href(lastArticle ? `/theory/${lastArticle.subject}/${lastArticle.slug}` : `/theory/${progress.lastSubject}`)}>
              <span class="num sn-mono">03</span>
              <div><strong>{lastArticle?.title ?? 'Конспекты по предмету'}</strong><span>Теория · {lastArticle?.read ?? '10 мин'}</span></div>
              <span class="state">→</span>
            </a>

            {#if variantHref}
              <a class="today-row" href={href(variantHref)}>
                <span class="num sn-mono">04</span>
                <div><strong>Вариант № {formatVariant(progress.variant)}</strong><span>Пробник · 8 заданий</span></div>
                <span class="state">→</span>
              </a>
            {:else}
              <button class="today-row" onclick={onvariant}>
                <span class="num sn-mono">04</span>
                <div><strong>Собрать пробник</strong><span>По номеру варианта</span></div>
                <span class="state">→</span>
              </button>
            {/if}
          </div>

          <Button size="sm" variant="ghost" arrow onclick={() => (location.hash = '#/trainer')}>Открыть тренажёр</Button>
        </div>
      </div>

      <div class="stats">
        <div><span class="sn-mono">решено</span><strong>{overall.solved} <small>из {overall.total}</small></strong><em>{overall.percent}% банка</em></div>
        <div><span class="sn-mono">точность</span><strong>{overall.accuracy} <small>%</small></strong><em>{overall.attempts} попыток</em></div>
        <div><span class="sn-mono">время</span><strong>{formatSeconds(overall.seconds)}</strong><em>за всё время</em></div>
        <div><span class="sn-mono">серия</span><strong>{streak} <small>дн.</small></strong><em>{streak >= 3 ? 'так держать' : 'цель — 3 дня'}</em></div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container">
      <div class="grid-2">
        <div class="card activity">
          <div class="between">
            <div><h3>Активность</h3><p class="sn-mono">минуты за 7 дней</p></div>
            <div class="week-total"><strong>{weekMinutes}</strong><span class="sn-mono">мин</span></div>
          </div>
          <div class="chart" class:empty={weekMinutes === 0}>
            {#each days as day (day.key)}
              <div class="bar-col" title={`${day.label}: ${day.minutes} мин, ${day.tasks} заданий`}>
                <span class="bar-val sn-mono">{day.minutes}</span>
                <div class="bar-track"><span style:height="{day.minutes ? Math.max(4, Math.round((day.minutes / maxMinutes) * 100)) : 2}%"></span></div>
                <span class="bar-day sn-mono">{day.label}</span>
              </div>
            {/each}
          </div>
          <div class="chart-foot">
            <span class="dot"></span>
            {#if weekMinutes > 0}
              занятия <span class="sn-mono">в среднем {Math.max(1, Math.round(weekMinutes / 7))} мин в день</span>
            {:else}
              пока нет данных — начни с любого задания
            {/if}
          </div>
        </div>

        <div class="card subjects">
          <div class="between"><h3>Предметы</h3><a class="link" href={href('/')}>все →</a></div>
          <div class="subj-list">
            {#each subjects as subject (subject.id)}
              <a class="subj" href={subjectHref(subject.id)}>
                <Ring value={subject.stats.percent} size={44} stroke={3.5} />
                <div class="subj-main">
                  <div class="between"><strong>{subject.name}</strong><span class="sn-mono">{subject.stats.solved} / {subject.stats.total}</span></div>
                  <div class="track"><span style:width="{subject.stats.percent}%"></span></div>
                  <span class="subj-left sn-mono">{subject.stats.accuracy}% точность · {formatSeconds(subject.stats.seconds)}</span>
                </div>
              </a>
            {/each}
          </div>
          {#if variantHref}
            <a class="exam" href={href(variantHref)}>
              <span class="sn-mono">твой вариант</span>
              <strong>№ {formatVariant(progress.variant)} · {subjectById(progress.variantSubject)?.name}</strong>
              <span class="sn-mono orange">открыть →</span>
            </a>
          {:else}
            <button class="exam" onclick={onvariant}>
              <span class="sn-mono">пробник</span>
              <strong>Открыть вариант по номеру</strong>
              <span class="sn-mono orange">8 заданий · 30 мин</span>
            </button>
          {/if}
        </div>
      </div>

      <div class="grid-2 lower">
        <div class="card achievements">
          <div class="between"><h3>Достижения</h3><span class="sn-mono">{doneAch} из {ach.length}</span></div>
          <div class="ach-grid">
            {#each ach as item, i (item.id)}
              <div class="ach" class:locked={!item.done}>
                <span class="ach-icon sn-mono">{String(i + 1).padStart(2, '0')}</span>
                <div><strong>{item.title}</strong><p>{item.text}</p></div>
                <span class="ach-state">{item.done ? '✓' : item.progress}</span>
              </div>
            {/each}
          </div>
        </div>

        <div class="card records">
          <div class="between"><h3>Личные рекорды</h3><span class="sn-mono">без соседей</span></div>
          <div class="record-list">
            <div class="record"><span class="sn-mono">лучший день</span><strong>{rec.bestDayTasks} заданий</strong><em>{formatSeconds(rec.bestDaySeconds)}</em></div>
            <div class="record"><span class="sn-mono">серия</span><strong>{rec.bestStreak} дн.</strong><em>максимум</em></div>
            <div class="record"><span class="sn-mono">точность</span><strong>{rec.bestAccuracy}%</strong><em>за всё время</em></div>
            <div class="record"><span class="sn-mono">всего</span><strong>{formatSeconds(rec.totalSeconds)}</strong><em>занятий</em></div>
          </div>
          <p class="record-note">Здесь нет рейтинга: сравнивай себя с собой вчерашним.</p>
        </div>
      </div>

      <div class="card heat">
        <div class="between">
          <div><h3>Активность за 8 недель</h3><p class="sn-mono">каждая клетка — день</p></div>
          <span class="sn-mono orange">{streak} дн. подряд</span>
        </div>
        <div class="heatmap">
          {#each heat as cell (cell.key)}
            <span class="cell" data-level={cell.level} title={`${cell.key}: ${cell.tasks} заданий`}></span>
          {/each}
        </div>
        <div class="legend">
          <span class="sn-mono">меньше</span>
          <span class="cell" data-level="0"></span>
          <span class="cell" data-level="1"></span>
          <span class="cell" data-level="2"></span>
          <span class="cell" data-level="3"></span>
          <span class="cell" data-level="4"></span>
          <span class="sn-mono">больше</span>
        </div>
      </div>

      <div class="danger">
        {#if confirmReset}
          <p>Сбросить весь прогресс в этом браузере? Это нельзя отменить.</p>
          <div class="danger-actions">
            <button class="danger-yes" onclick={() => { resetProgress(); confirmReset = false; }}>Да, сбросить</button>
            <button class="danger-no" onclick={() => (confirmReset = false)}>Отмена</button>
          </div>
        {:else}
          <p>Прогресс хранится только в этом браузере. Очистка данных сайта тоже его удалит.</p>
          <button class="danger-link" onclick={() => (confirmReset = true)}>Сбросить прогресс</button>
        {/if}
      </div>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: 30px;
  }

  .top {
    padding: 28px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .greet {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 22px;
  }

  .date {
    display: block;
    margin-bottom: 8px;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .greet h1 {
    font-size: clamp(34px, 4.5vw, 54px);
  }

  .greet p {
    margin-top: 8px;
    font-size: var(--sn-text);
    color: var(--sn-muted);
  }

  .empty-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 12px;
    padding: 18px 20px;
    border: 1px solid var(--sn-orange);
    background: var(--sn-orange-soft);
  }

  .empty-banner .sn-mono {
    color: var(--sn-orange-ink);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .empty-banner h2 {
    margin: 6px 0 4px;
    font-size: clamp(19px, 2vw, 24px);
  }

  .empty-banner p {
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .empty-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    flex: none;
  }

  .top-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 10px;
    margin-bottom: 10px;
  }

  .hero-card {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    min-height: 270px;
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.4) 1px, transparent 1px) 0 0 / 100% 32px,
      var(--sn-paper);
    overflow: hidden;
  }

  .hero-copy {
    padding: 26px;
  }

  .hero-copy h2 {
    margin: 14px 0 12px;
    font-size: clamp(24px, 2.8vw, 36px);
    line-height: 1.02;
  }

  .hero-copy p {
    max-width: 380px;
    font-size: var(--sn-text);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .goals {
    display: flex;
    gap: 24px;
    margin-top: 22px;
    padding-top: 16px;
    border-top: 1px solid var(--sn-grid);
  }

  .goals .sn-mono {
    display: block;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .goals strong {
    display: block;
    margin-top: 2px;
    font-family: var(--sn-display);
    font-size: 19px;
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  .goals small {
    margin-left: 2px;
    font-size: var(--sn-small);
    color: var(--sn-muted);
    font-weight: 500;
  }

  .hero-art {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    min-height: 240px;
  }

  .hero-art :global(.sn-character) {
    height: 236px;
    width: auto;
  }

  .score-ring {
    position: absolute;
    top: 20px;
    right: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
  }

  .score-ring .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .today {
    display: flex;
    flex-direction: column;
    padding: 20px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .today h3,
  .card h3 {
    font-family: var(--sn-body);
    font-size: 15px;
    font-weight: 650;
    letter-spacing: -0.02em;
  }

  .today .sn-mono,
  .card .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .today-list {
    flex: 1;
    margin: 12px 0;
  }

  .today-row {
    display: flex;
    align-items: center;
    gap: 9px;
    width: 100%;
    padding: 8px 0;
    border: 0;
    border-bottom: 1px dashed var(--sn-grid);
    background: none;
    text-align: left;
    cursor: pointer;
  }

  .today-row:last-child {
    border-bottom: 0;
  }

  .today-row:hover strong {
    color: var(--sn-orange-ink);
  }

  .today-row .num {
    flex: none;
    color: var(--sn-dim);
  }

  .today-row div {
    flex: 1;
    min-width: 0;
  }

  .today-row strong {
    display: block;
    font-size: var(--sn-small);
    line-height: 1.3;
    transition: color 0.2s;
  }

  .today-row div span {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .today-row .state {
    flex: none;
    color: var(--sn-orange-ink);
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1px;
    background: var(--sn-grid);
    border: 1px solid var(--sn-grid);
    margin-bottom: 22px;
  }

  .stats > div {
    padding: 15px;
    background: var(--sn-paper);
  }

  .stats .sn-mono {
    display: block;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .stats strong {
    display: block;
    margin: 2px 0;
    font-family: var(--sn-display);
    font-size: 21px;
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }

  .stats strong small {
    font-size: var(--sn-small);
    color: var(--sn-muted);
    font-weight: 500;
  }

  .stats em {
    font-style: normal;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-ink);
  }

  .body {
    padding-top: 22px;
  }

  .grid-2 {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 10px;
    margin-bottom: 10px;
  }

  .lower {
    grid-template-columns: 1.25fr 0.75fr;
  }

  .card {
    position: relative;
    padding: 20px;
    border: 1px solid var(--sn-grid);
    border-radius: 0;
    background: var(--sn-white);
  }

  .between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .week-total {
    text-align: right;
  }

  .week-total strong {
    font-family: var(--sn-display);
    font-size: 20px;
    font-weight: 800;
  }

  .week-total .sn-mono {
    display: block;
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .chart {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    height: 170px;
    margin-top: 18px;
  }

  .bar-col {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }

  .bar-val {
    font-size: var(--sn-small);
    color: var(--sn-dim);
    opacity: 0;
    transition: opacity 0.2s;
  }

  .bar-col:hover .bar-val {
    opacity: 1;
  }

  .chart.empty .bar-val {
    opacity: 0.4;
  }

  .bar-track {
    flex: 1;
    width: 100%;
    display: flex;
    align-items: flex-end;
    background: var(--sn-paper);
  }

  .bar-track span {
    display: block;
    width: 100%;
    min-height: 2px;
    background: var(--sn-ink);
    transition: background 0.2s;
  }

  .bar-col:hover .bar-track span {
    background: var(--sn-orange);
  }

  .bar-day {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .chart-foot {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--sn-grid);
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .chart-foot .sn-mono {
    margin-left: auto;
    font-size: var(--sn-small);
  }

  .chart-foot .dot {
    width: 6px;
    height: 6px;
    background: var(--sn-orange);
  }

  .link {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
  }

  .subj-list {
    margin: 12px 0;
  }

  .subj {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border-bottom: 1px dashed var(--sn-grid);
  }

  .subj:last-child {
    border-bottom: 0;
  }

  .subj-main {
    flex: 1;
    min-width: 0;
  }

  .subj-main strong {
    font-size: var(--sn-small);
  }

  .subj-main .sn-mono {
    font-size: var(--sn-small);
  }

  .track {
    height: 2px;
    margin: 6px 0 3px;
    background: var(--sn-grid);
  }

  .track span {
    display: block;
    height: 100%;
    background: var(--sn-orange);
  }

  .subj-left {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .exam {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    padding: 10px;
    border: 1px solid var(--sn-orange);
    background: var(--sn-orange-soft);
    text-align: left;
    cursor: pointer;
  }

  .exam .sn-mono {
    font-size: var(--sn-small);
  }

  .exam strong {
    font-size: var(--sn-small);
  }

  .orange {
    color: var(--sn-orange-ink) !important;
  }

  .ach-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin-top: 12px;
  }

  .ach {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px;
    border: 1px solid var(--sn-grid);
  }

  .ach.locked {
    background: var(--sn-paper-2);
    border-style: dashed;
  }

  .ach.locked strong,
  .ach.locked p,
  .ach.locked .ach-icon {
    color: var(--sn-muted);
  }

  .ach-icon {
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .ach div {
    flex: 1;
    min-width: 0;
  }

  .ach strong {
    display: block;
    font-size: var(--sn-small);
  }

  .ach p {
    font-size: var(--sn-small);
    line-height: 1.3;
    color: var(--sn-dim);
  }

  .ach-state {
    flex: none;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .ach.locked .ach-state {
    color: var(--sn-dim);
  }

  .record-list {
    margin-top: 12px;
  }

  .record {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 9px 0;
    border-bottom: 1px dashed var(--sn-grid);
  }

  .record:last-child {
    border-bottom: 0;
  }

  .record .sn-mono {
    width: 88px;
    flex: none;
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .record strong {
    font-size: var(--sn-small);
  }

  .record em {
    margin-left: auto;
    font-style: normal;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .record-note {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--sn-grid);
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .heat {
    margin-top: 10px;
  }

  .heatmap {
    display: grid;
    grid-template-columns: repeat(28, 1fr);
    gap: 3px;
    margin-top: 16px;
  }

  .cell {
    aspect-ratio: 1;
    background: var(--sn-grid);
  }

  .cell[data-level='1'] { background: #e3e2dc; }
  .cell[data-level='2'] { background: #c9c8c1; }
  .cell[data-level='3'] { background: #8f8d86; }
  .cell[data-level='4'] { background: var(--sn-orange); }

  .legend {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    margin-top: 8px;
  }

  .legend .cell {
    width: 9px;
    height: 9px;
    flex: none;
  }

  .legend .sn-mono {
    font-size: var(--sn-small);
  }

  .danger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 10px;
    padding: 14px 16px;
    border: 1px dashed var(--sn-grid-strong);
  }

  .danger p {
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .danger-link,
  .danger-no {
    padding: 4px 0;
    border: 0;
    background: none;
    font-size: var(--sn-small);
    color: var(--sn-muted);
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
  }

  .danger-link:hover,
  .danger-no:hover {
    color: var(--sn-ink);
  }

  .danger-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: none;
  }

  .danger-yes {
    padding: 7px 12px;
    border: 1px solid var(--sn-orange);
    background: var(--sn-orange);
    color: #fff;
    font-size: var(--sn-small);
    cursor: pointer;
  }

  @media (max-width: 1000px) {
    .top-grid,
    .grid-2,
    .lower {
      grid-template-columns: 1fr;
    }

    .stats {
      grid-template-columns: 1fr 1fr;
    }

    .hero-art {
      min-height: 220px;
    }
  }

  @media (max-width: 700px) {
    .greet {
      flex-direction: column;
      align-items: flex-start;
    }

    .empty-banner {
      flex-direction: column;
      align-items: flex-start;
    }

    .hero-card {
      grid-template-columns: 1fr;
    }

    .hero-art {
      min-height: 190px;
    }

    .hero-art :global(.sn-character) {
      height: 190px;
    }

    .score-ring {
      top: 12px;
      right: 12px;
    }

    .ach-grid {
      grid-template-columns: 1fr;
    }

    .heatmap {
      grid-template-columns: repeat(14, 1fr);
    }

    .danger {
      flex-direction: column;
      align-items: flex-start;
    }
  }

  @media (max-width: 440px) {
    .stats > div {
      padding: 11px;
    }

    .stats strong {
      font-size: 17px;
    }

    .goals {
      gap: 16px;
    }
  }
</style>
