<script lang="ts">
  import { ARTICLE_LIST } from '../lib/learning/theory';
  import { subjectById } from '../lib/data';
  import SubjectScene from '../lib/new/SubjectScene.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import { href } from '../lib/router.svelte';

  const totalMinutes = ARTICLE_LIST.reduce((sum, article) => sum + Number.parseInt(article.read, 10), 0);
</script>

<svelte:head>
  <title>Теория — Соткино</title>
  <meta name="description" content="Короткие конспекты по математике, физике и информатике: формулы, примеры и разбор типичных ошибок." />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs items={[{ label: 'Главная', href: href('/') }, { label: 'Теория' }]} />

      <div class="hero-grid">
        <div>
          <span class="sn-label">Конспекты</span>
          <h1>Теория без воды</h1>
          <p class="lead">
            Одна тема — один короткий конспект. Формулы, примеры и разбор ошибок, после которых можно сразу идти решать.
          </p>
        </div>
        <div class="hero-stats">
          <div><span class="sn-mono">конспектов</span><strong>{ARTICLE_LIST.length}</strong></div>
          <div><span class="sn-mono">чтения</span><strong>{totalMinutes} мин</strong></div>
          <div><span class="sn-mono">задач</span><strong>{ARTICLE_LIST.length}</strong></div>
        </div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container">
      <div class="list-head">
        <h2>Выбери конспект</h2>
        <p>Каждый конспект заканчивается задачей — можно проверить себя сразу.</p>
      </div>

      <div class="cards">
        {#each ARTICLE_LIST as article (article.subject)}
          {@const item = subjectById(article.subject)}
          <a class="card" href={href(`/theory/${article.subject}`)}>
            <div class="card-art">
              <SubjectScene id={article.subject} label={`Иллюстрация: ${item?.name ?? ''}`} />
            </div>
            <div class="card-body">
              <div class="card-top">
                <span class="sn-mono">{article.kicker}</span>
                <span class="level">{article.level}</span>
              </div>
              <h3>{article.title}</h3>
              <p>{article.intro}</p>
              <div class="card-foot">
                <span class="sn-mono">{article.read} чтения · {article.sections.length} блока</span>
                <span class="read">Читать →</span>
              </div>
            </div>
          </a>
        {/each}
      </div>

      <div class="note">
        <span class="sn-mono">как читать</span>
        <p>Не конспектируй всё подряд. Прочитал блок — закрой и перескажи вслух. Не получилось — вернись, это и есть слабое место.</p>
        <Button size="sm" variant="ghost" arrow onclick={() => (location.hash = '#/trainer')}>Сразу к заданиям</Button>
      </div>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: 30px;
  }

  .hero {
    padding: 26px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: clamp(24px, 4vw, 56px);
    align-items: end;
    padding: clamp(28px, 4vw, 46px) 0 clamp(26px, 4vw, 40px);
  }

  h1 {
    margin: 10px 0 12px;
    font-size: clamp(38px, 5.4vw, 72px);
    line-height: 1.02;
    letter-spacing: -0.06em;
  }

  .lead {
    max-width: 52ch;
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .hero-stats {
    display: grid;
    grid-template-columns: repeat(3, auto);
    justify-content: end;
    gap: 22px;
    padding-bottom: 4px;
  }

  .hero-stats span {
    display: block;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .hero-stats strong {
    display: block;
    margin-top: 2px;
    font-family: var(--sn-display);
    font-size: 21px;
    font-weight: 800;
    letter-spacing: -0.04em;
  }

  .body {
    padding: clamp(30px, 4vw, 48px) 0;
  }

  .list-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 18px;
  }

  .list-head h2 {
    font-size: clamp(24px, 3vw, 34px);
  }

  .list-head p {
    max-width: 44ch;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .card {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    transition: border-color 0.2s, transform 0.25s var(--sn-ease);
  }

  .card:hover {
    border-color: var(--sn-ink);
    transform: translateY(-2px);
  }

  .card-art {
    height: 190px;
    padding: 8px 12px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    overflow: hidden;
  }

  .card-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 16px;
  }

  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  .card-top .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .level {
    padding: 2px 6px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .card h3 {
    font-size: clamp(19px, 2vw, 23px);
    line-height: 1.1;
  }

  .card p {
    flex: 1;
    margin: 8px 0 14px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
    display: -webkit-box;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--sn-grid);
  }

  .card-foot .sn-mono {
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .read {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    font-weight: 600;
  }

  .note {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px 20px;
    margin-top: 18px;
    padding: 16px 18px;
    border: 1px dashed var(--sn-grid-strong);
  }

  .note .sn-mono {
    color: var(--sn-orange-ink);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .note p {
    flex: 1;
    min-width: 240px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  @media (max-width: 1000px) {
    .cards {
      grid-template-columns: 1fr 1fr;
    }

    .hero-grid {
      grid-template-columns: 1fr;
    }

    .hero-stats {
      justify-content: start;
    }
  }

  @media (max-width: 680px) {
    .cards {
      grid-template-columns: 1fr;
    }

    .list-head {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .hero-stats {
      grid-template-columns: repeat(3, auto);
      gap: 16px;
    }
  }
</style>
