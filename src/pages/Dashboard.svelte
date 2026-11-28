<script lang="ts">
  import { SUBJECTS, DAILY_PLAN, ACHIEVEMENTS, LEADERBOARD, WEEK } from '../lib/data';
  import Button from '../lib/new/Button.svelte';
  import Ring from '../lib/new/Ring.svelte';
  import Character from '../lib/new/Character.svelte';
  import { href } from '../lib/router.svelte';

  const doneCount = $derived(DAILY_PLAN.filter((p) => p.done).length);
  const today = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' }).format(new Date());
  const max = Math.max(...WEEK.map((d) => d.minutes));

  const subjectProgress = [
    { id: 'math', name: 'Математика', value: 63, tasks: 342, left: '9 тем' },
    { id: 'physics', name: 'Физика', value: 41, tasks: 128, left: '12 тем' },
    { id: 'cs', name: 'Информатика', value: 74, tasks: 216, left: '5 тем' },
  ];

  const heat = [
    0, 1, 2, 0, 3, 2, 1, 0, 2, 3, 4, 2, 0, 1, 3, 2, 4, 3, 1, 0, 2, 4, 3, 2, 1, 3, 0, 2,
    1, 4, 3, 2, 0, 1, 3, 4, 2, 1, 0, 3, 2, 4, 1, 0, 2, 3, 1, 4, 2, 0, 1, 3, 4, 2, 0, 1,
  ];
</script>

<svelte:head>
  <title>Личный кабинет — Соткино</title>
  <meta name="description" content="Прогресс подготовки к ЕГЭ: темы, задания, серия дней, достижения и план." />
</svelte:head>

<div class="page">
  <section class="top">
    <div class="sn-container">
      <div class="greet">
        <div>
          <span class="date sn-mono">{today}</span>
          <h1>Прогресс подготовки</h1>
          <p>Демонстрационные данные</p>
        </div>
        <Button arrow onclick={() => (location.hash = '#/trainer')}>Продолжить</Button>
      </div>

      <div class="top-grid">
        <div class="hero-card">
          <div class="hero-copy">
            <span class="sn-label">серия 12 дней</span>
            <h2>Баллы за пробник</h2>
            <p>В среднем 47 минут занятий в день.</p>
            <div class="goals">
              <div><span class="sn-mono">цель</span><strong>85+</strong></div>
              <div><span class="sn-mono">сейчас</span><strong>76</strong></div>
              <div><span class="sn-mono">рост</span><strong class="orange">+12</strong></div>
            </div>
          </div>
          <div class="hero-art">
            <Character pose="point" height={240} animated={false} />
            <div class="score-ring">
              <Ring value={76} size={100} stroke={6} />
              <span class="sn-mono">баллов</span>
            </div>
          </div>
        </div>

        <div class="today">
          <div class="between">
            <div>
              <h3>План на сегодня</h3>
              <p class="sn-mono">{doneCount} из {DAILY_PLAN.length} готово</p>
            </div>
            <Ring value={(doneCount / DAILY_PLAN.length) * 100} size={50} stroke={4} />
          </div>

          <div class="today-list">
            {#each DAILY_PLAN as item (item.title)}
              <div class="today-row" class:done={item.done}>
                <span class="check">{#if item.done}✓{/if}</span>
                <div><strong>{item.title}</strong><span>{item.meta}</span></div>
                <span class="state">{item.done ? 'готово' : '→'}</span>
              </div>
            {/each}
          </div>

          <Button size="sm" variant="ghost" arrow onclick={() => (location.hash = '#/trainer')}>Открыть тренажёр</Button>
        </div>
      </div>

      <div class="stats">
        <div><span class="sn-mono">всего времени</span><strong>28,5 <small>ч</small></strong><em>+4,2 ч за неделю</em></div>
        <div><span class="sn-mono">решено задач</span><strong>686</strong><em>+127 за неделю</em></div>
        <div><span class="sn-mono">точность</span><strong>81 <small>%</small></strong><em>+4% за неделю</em></div>
        <div><span class="sn-mono">место в рейтинге</span><strong>#4</strong><em>из 1 284</em></div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container">
      <div class="grid-2">
        <div class="card activity">
          <div class="between">
            <div><h3>Активность</h3><p class="sn-mono">минуты за 7 дней</p></div>
            <div class="week-total"><strong>344</strong><span class="sn-mono">минут</span></div>
          </div>
          <div class="chart">
            {#each WEEK as day (day.day)}
              <div class="bar-col">
                <span class="bar-val sn-mono">{day.minutes}</span>
                <div class="bar-track"><span style:height="{Math.round((day.minutes / max) * 100)}%"></span></div>
                <span class="bar-day sn-mono">{day.day}</span>
              </div>
            {/each}
          </div>
          <div class="chart-foot"><span class="dot"></span> занятия <span class="sn-mono">средний день — 49 минут</span></div>
        </div>

        <div class="card subjects">
          <div class="between"><h3>Предметы</h3><a class="link" href={href('/')}>все →</a></div>
          <div class="subj-list">
            {#each subjectProgress as s (s.id)}
              <a class="subj" href={href(`/${s.id}`)}>
                <Ring value={s.value} size={44} stroke={3.5} />
                <div class="subj-main">
                  <div class="between"><strong>{s.name}</strong><span class="sn-mono">{s.tasks} задач</span></div>
                  <div class="track"><span style:width="{s.value}%"></span></div>
                  <span class="subj-left sn-mono">осталось {s.left}</span>
                </div>
              </a>
            {/each}
          </div>
          <div class="exam">
            <span class="sn-mono">пробник</span>
            <strong>В субботу · математика · 10:00</strong>
            <span class="sn-mono orange">через 2 дня</span>
          </div>
        </div>
      </div>

      <div class="grid-2 lower">
        <div class="card achievements">
          <div class="between"><h3>Достижения</h3><span class="sn-mono">3 из 6</span></div>
          <div class="ach-grid">
            {#each ACHIEVEMENTS as a, i (a.title)}
              <div class="ach" class:locked={!a.done}>
                <span class="ach-icon">{String(i + 1).padStart(2, '0')}</span>
                <div><strong>{a.title}</strong><p>{a.text}</p></div>
                <span class="ach-state">{a.done ? '✓' : '·'}</span>
              </div>
            {/each}
          </div>
        </div>

        <div class="card leaders">
          <div class="between"><h3>Рейтинг недели</h3><span class="sn-mono">обновлено 5 мин назад</span></div>
          <div class="leader-list">
            {#each LEADERBOARD as p (p.name)}
              <div class="leader" class:me={p.me}>
                <span class="place">{p.place === 1 ? '01' : p.place === 2 ? '02' : p.place === 3 ? '03' : `0${p.place}`}</span>
                <span class="avatar">{p.name[0]?.toUpperCase()}</span>
                <div class="l-main"><strong>{p.name}{#if p.me}<em>ты</em>{/if}</strong><span class="sn-mono">серия {p.streak} дней</span></div>
                <strong class="score">{p.score.toLocaleString('ru-RU')}</strong>
              </div>
            {/each}
          </div>
          <Button size="sm" variant="ghost" onclick={() => (location.hash = '#/')}>Весь рейтинг</Button>
        </div>
      </div>

      <div class="card heat">
        <div class="between">
          <div><h3>Активность за 8 недель</h3><p class="sn-mono">каждая клетка — день</p></div>
          <span class="sn-mono orange">12 дней подряд</span>
        </div>
        <div class="heatmap">
          {#each heat as level, i (i)}
            <span class="cell" data-level={level}></span>
          {/each}
        </div>
        <div class="legend"><span class="sn-mono">меньше</span><span class="cell" data-level="0"></span><span class="cell" data-level="1"></span><span class="cell" data-level="2"></span><span class="cell" data-level="3"></span><span class="cell" data-level="4"></span><span class="sn-mono">больше</span></div>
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
    margin-bottom: 26px;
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
    max-width: 350px;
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

  .orange {
    color: var(--sn-orange-ink);
  }

  .hero-art {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    min-height: 240px;
  }

  .hero-art :global(.sn-character) {
    height: 240px;
    width: auto;
  }

  .score-ring {
    position: absolute;
    top: 22px;
    right: 22px;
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
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .today .sn-mono,
  .card .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .today-list {
    flex: 1;
    margin: 14px 0;
  }

  .today-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    border-bottom: 1px dashed var(--sn-grid);
  }

  .today-row:last-child {
    border-bottom: 0;
  }

  .check {
    display: grid;
    place-items: center;
    width: 17px;
    height: 17px;
    flex: none;
    border: 1px solid var(--sn-grid-strong);
    font-size: var(--sn-small);
  }

  .today-row.done .check {
    background: var(--sn-ink);
    border-color: var(--sn-ink);
    color: var(--sn-paper);
  }

  .today-row div {
    flex: 1;
  }

  .today-row strong {
    display: block;
    font-size: var(--sn-small);
  }

  .today-row.done strong {
    color: var(--sn-dim);
    text-decoration: line-through;
  }

  .today-row span {
    font-size: var(--sn-small);
    color: var(--sn-dim);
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
    box-shadow: none;
  }

  .card::after {
    display: none;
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
    font-size: 11px;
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
    padding: 10px;
    border: 1px solid var(--sn-orange);
    background: var(--sn-orange-soft);
  }

  .exam .sn-mono {
    font-size: var(--sn-small);
  }

  .exam strong {
    font-size: var(--sn-small);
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

  .ach.locked strong {
    color: var(--sn-muted);
  }

  .ach.locked p {
    color: var(--sn-muted);
  }

  .ach.locked .ach-icon {
    color: var(--sn-muted);
  }

  .ach-icon {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .ach div {
    flex: 1;
  }

  .ach strong {
    display: block;
    font-size: 11px;
  }

  .ach p {
    font-size: var(--sn-small);
    line-height: 1.3;
    color: var(--sn-dim);
  }

  .ach-state {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .leader-list {
    margin: 12px 0;
  }

  .leader {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px;
    border-bottom: 1px dashed var(--sn-grid);
  }

  .leader.me {
    background: var(--sn-orange-soft);
    border-bottom-color: transparent;
  }

  .place {
    width: 18px;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .avatar {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    flex: none;
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-size: var(--sn-small);
    font-weight: 700;
  }

  .l-main {
    flex: 1;
  }

  .l-main strong {
    display: block;
    font-size: var(--sn-small);
  }

  .l-main em {
    margin-left: 5px;
    padding: 1px 4px;
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-size: var(--sn-small);
    font-style: normal;
  }

  .l-main .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .score {
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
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

    .heatmap .cell:nth-child(n + 29) {
      display: none;
    }
  }

  @media (max-width: 440px) {
    .stats {
      grid-template-columns: 1fr 1fr;
    }

    .stats > div {
      padding: 11px;
    }

    .stats strong {
      font-size: 17px;
    }
  }
</style>
