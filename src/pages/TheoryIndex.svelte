<script lang="ts">
  import { ARTICLE_LIST, articlesBySubject } from '../lib/learning/theory';
  import { notesBySubject } from '../lib/learning/notes';
  import { SUBJECTS, subjectById } from '../lib/data';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import { href, type SubjectId } from '../lib/router.svelte';

  let { subject }: { subject?: SubjectId } = $props();

  const active = $derived(subject ?? 'all');
  const filtered = $derived(subject ? articlesBySubject(subject) : ARTICLE_LIST);
  const totalMinutes = ARTICLE_LIST.reduce((sum, article) => sum + Number.parseInt(article.read, 10), 0);
  const totalSources = ARTICLE_LIST.reduce((sum, article) => sum + article.sources.length, 0);
  const totalNotes = SUBJECTS.reduce((sum, item) => sum + notesBySubject(item.id).length, 0);

  const filters = $derived([
    { id: 'all' as const, label: 'Все', count: ARTICLE_LIST.length },
    ...SUBJECTS.map((item) => ({
      id: item.id,
      label: item.name,
      count: articlesBySubject(item.id).length,
    })),
  ]);

  const subjectName = (id: SubjectId): string => subjectById(id)?.name ?? id;
</script>

<svelte:head>
  <title>{subject ? `Теория: ${subjectName(subject)}` : 'Теория'} — Соткино</title>
  <meta
    name="description"
    content="Теория по математике, физике и информатике по темам кодификатора ЕГЭ-2026: определения, формулы, разобранные примеры, типичные ошибки и источники."
  />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs
        items={[
          { label: 'Главная', href: href('/') },
          { label: 'Теория', href: href('/theory') },
          ...(subject ? [{ label: subjectName(subject) }] : []),
        ]}
      />

      <div class="hero-grid">
        <div>
          <span class="sn-label">Теория и разборы</span>
          <h1>{subject ? subjectName(subject) : 'Теория без воды'}</h1>
          <p class="lead">
            {subject
              ? `Все разборы по предмету «${subjectName(subject)}»: от базовых определений до экзаменационных приёмов. Каждый текст заканчивается задачей.`
              : 'Понятные разборы по темам кодификатора ЕГЭ-2026. Определения, формулы, разобранные примеры и типичные ошибки — с ссылками на проверенные источники.'}
          </p>
          <div class="hero-actions">
            <Button arrow href={href('/trainer')}>Перейти к заданиям</Button>
            <Button variant="ghost" href={href('/notes')}>Открыть конспекты</Button>
          </div>
        </div>
        <div class="hero-stats">
          <div><span class="sn-mono">разборов</span><strong>{ARTICLE_LIST.length}</strong></div>
          <div><span class="sn-mono">чтения</span><strong>{totalMinutes} мин</strong></div>
          <div><span class="sn-mono">источников</span><strong>{totalSources}</strong></div>
        </div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container">
      <div class="list-head">
        <div>
          <span class="sn-label">Библиотека</span>
          <h2>{subject ? `Разборы: ${subjectName(subject)}` : 'Выбери тему'}</h2>
        </div>
        <p>Каждый разбор заканчивается задачей — можно проверить себя сразу, не переходя в тренажёр.</p>
      </div>

      <nav class="filters" aria-label="Фильтр разборов по предметам">
        {#each filters as filter (filter.id)}
          <a
            class="chip"
            class:active={active === filter.id}
            aria-current={active === filter.id ? 'page' : undefined}
            href={href(filter.id === 'all' ? '/theory' : `/theory/${filter.id}`)}
          >
            {filter.label}
            <span>{filter.count}</span>
          </a>
        {/each}
        <span class="shown sn-mono">показано {filtered.length}</span>
      </nav>

      <div class="cards">
        {#each filtered as article, i (article.slug)}
          {@const item = subjectById(article.subject)}
          <a class="card" href={href(`/theory/${article.subject}/${article.slug}`)}>
            <div class="card-top">
              <span class="num sn-mono">{String(i + 1).padStart(2, '0')}</span>
              <span class="subject sn-mono">{item?.name ?? article.subject}</span>
              <span class="read sn-mono">{article.read}</span>
            </div>
            <h3>{article.title}</h3>
            <p>{article.intro}</p>
            <div class="tags">
              {#each article.tags.slice(0, 3) as tag (tag)}
                <span>{tag}</span>
              {/each}
            </div>
            <div class="card-foot">
              <span class="sn-mono">{article.sections.length} блоков · {article.level}</span>
              <span class="go">Читать →</span>
            </div>
          </a>
        {/each}
      </div>

      <div class="note">
        <span class="sn-mono">откуда материал</span>
        <p>
          Формулы и определения сверены с навигатором подготовки ФИПИ 2026 года и энциклопедическими источниками. Полный список ссылок — в конце каждого разбора.
        </p>
        <Button size="sm" variant="ghost" arrow href={href('/legal')}>О материалах</Button>
      </div>

      <div class="notes-banner">
        <div>
          <span class="sn-label">Повторение</span>
          <h2>Нужна версия на один лист?</h2>
          <p>
            {totalNotes} конспектов-шпаргалок: только формулы, алгоритмы и правила. Их удобно распечатать и повторять перед пробником.
          </p>
        </div>
        <Button arrow href={href('/notes')}>Открыть конспекты</Button>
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
    max-width: 58ch;
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 20px;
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
    margin-top: 6px;
    font-size: clamp(24px, 3vw, 34px);
  }

  .list-head p {
    max-width: 44ch;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 18px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    font-size: var(--sn-small);
    color: var(--sn-muted);
    transition: all 0.2s;
  }

  .chip:hover {
    border-color: var(--sn-ink);
    color: var(--sn-ink);
  }

  .chip.active {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .chip span {
    font-family: var(--sn-mono);
    font-size: 10px;
    opacity: 0.65;
  }

  .shown {
    margin-left: auto;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .card {
    display: flex;
    flex-direction: column;
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    transition: border-color 0.2s, transform 0.25s var(--sn-ease);
  }

  .card:hover {
    border-color: var(--sn-ink);
    transform: translateY(-2px);
  }

  .card-top {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .card-top .num {
    color: var(--sn-orange-ink);
  }

  .card-top .subject {
    color: var(--sn-muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .card-top .read {
    margin-left: auto;
    color: var(--sn-dim);
  }

  .card h3 {
    margin-top: 14px;
    font-size: clamp(19px, 2vw, 23px);
    line-height: 1.12;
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

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 12px;
  }

  .tags span {
    padding: 3px 6px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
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

  .go {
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

  .notes-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    margin-top: 30px;
    padding: clamp(20px, 3vw, 32px);
    border: 1px solid var(--sn-ink);
    background: var(--sn-paper-2);
  }

  .notes-banner h2 {
    margin: 6px 0 8px;
    font-size: clamp(24px, 3vw, 34px);
  }

  .notes-banner p {
    max-width: 56ch;
    font-size: var(--sn-text);
    line-height: 1.55;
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

    .shown {
      width: 100%;
      margin-left: 0;
    }

    .notes-banner {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
