<script lang="ts">
  import { NOTES, notesBySubject, totalNoteBlocks } from '../lib/learning/notes';
  import { SUBJECTS, subjectById } from '../lib/data';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import { href, type SubjectId } from '../lib/router.svelte';

  let { subject }: { subject?: SubjectId } = $props();

  const active = $derived(subject ?? 'all');
  const filtered = $derived(subject ? notesBySubject(subject) : NOTES);
  const groups = $derived(
    subject
      ? [{ id: subject, name: subjectById(subject)?.name ?? subject, notes: notesBySubject(subject) }]
      : SUBJECTS.map((item) => ({
          id: item.id,
          name: item.name,
          notes: notesBySubject(item.id),
        })),
  );

  const filters = $derived([
    { id: 'all' as const, label: 'Все', count: NOTES.length },
    ...SUBJECTS.map((item) => ({
      id: item.id,
      label: item.name,
      count: notesBySubject(item.id).length,
    })),
  ]);
</script>

<svelte:head>
  <title>{subject ? `Конспекты: ${subjectById(subject)?.name ?? ''}` : 'Конспекты'} — Соткино</title>
  <meta
    name="description"
    content="Конспекты-шпаргалки по математике, физике и информатике: формулы, алгоритмы, правила и типичные ошибки. Можно распечатать."
  />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs
        items={[
          { label: 'Главная', href: href('/') },
          { label: 'Конспекты', href: href('/notes') },
          ...(subject ? [{ label: subjectById(subject)?.name ?? '' }] : []),
        ]}
      />

      <div class="hero-grid">
        <div>
          <span class="sn-label">Шпаргалки</span>
          <h1>{subject ? `Конспекты: ${subjectById(subject)?.name ?? ''}` : 'Всё главное на одном листе'}</h1>
          <p class="lead">
            Конспекты-картинки по ключевым темам ЕГЭ: формулы, определения и алгоритмы на одном постере. Скачайте PNG или SVG, распечатайте и повторяйте.
          </p>
          <div class="hero-actions">
            <Button arrow href={href('/theory')}>Подробная теория</Button>
            <Button variant="ghost" href={href('/trainer')}>К заданиям</Button>
          </div>
        </div>
        <div class="hero-stats">
          <div><span class="sn-mono">конспектов</span><strong>{NOTES.length}</strong></div>
          <div><span class="sn-mono">блоков</span><strong>{totalNoteBlocks()}</strong></div>
          <div><span class="sn-mono">предмета</span><strong>{SUBJECTS.length}</strong></div>
        </div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container">
      <div class="list-head">
        <div>
          <span class="sn-label">Библиотека</span>
          <h2>{subject ? `Шпаргалки: ${subjectById(subject)?.name ?? ''}` : 'Выбери конспект'}</h2>
        </div>
        <p>Каждый конспект — готовый постер: PNG, SVG и текстовая версия. Открывается и печатается без потери качества.</p>
      </div>

      <nav class="filters" aria-label="Фильтр конспектов по предметам">
        {#each filters as filter (filter.id)}
          <a
            class="chip"
            class:active={active === filter.id}
            aria-current={active === filter.id ? 'page' : undefined}
            href={href(filter.id === 'all' ? '/notes' : `/notes/${filter.id}`)}
          >
            {filter.label}
            <span>{filter.count}</span>
          </a>
        {/each}
        <span class="shown sn-mono">показано {filtered.length}</span>
      </nav>

      {#each groups as group (group.id)}
        <div class="group">
          <div class="group-head">
            <h2>{group.name}</h2>
            <span class="sn-mono">{group.notes.length} конспекта · {group.notes.reduce((s, n) => s + n.blocks.length, 0)} блоков</span>
          </div>

          <div class="cards">
            {#each group.notes as note (note.slug)}
              <a class="card" href={href(`/notes/${note.subject}/${note.slug}`)}>
                <div class="thumb">
                  <img src={note.image} alt={`Конспект-картинка: ${note.title}`} loading="lazy" />
                </div>
                <div class="card-body">
                  <div class="card-top">
                    <span class="sn-mono">{note.kicker}</span>
                    <span class="sn-mono">{note.read}</span>
                  </div>
                  <h3>{note.title}</h3>
                  <p>{note.subtitle}</p>
                  <div class="card-foot">
                    <span class="sn-mono">{note.blocks.length} блоков · PNG / SVG</span>
                    <span class="go">Открыть →</span>
                  </div>
                </div>
              </a>
            {/each}
          </div>
        </div>
      {/each}

      <div class="how">
        <div class="how-copy">
          <span class="sn-label">как пользоваться</span>
          <h2>Теория → конспект → задачи</h2>
        </div>
        <div class="how-steps">
          <div><span class="sn-mono">01</span><p>Прочитайте подробный конспект по теме, если тема новая.</p></div>
          <div><span class="sn-mono">02</span><p>Повторите формулы по шпаргалке — не подглядывая в разбор.</p></div>
          <div><span class="sn-mono">03</span><p>Решите 3–5 задач в тренажёре. Ошибки вернутся в работу над ошибками.</p></div>
        </div>
      </div>

      <div class="note">
        <span class="sn-mono">источники</span>
        <p>
          Конспекты собраны по кодификатору и навигатору ФИПИ-2026, формулам из школьной программы и указанным в каждом конспекте статьям. Материалы не заменяют учебник.
        </p>
        <Button size="sm" variant="ghost" arrow href={href('/legal')}>Подробнее</Button>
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
    font-size: clamp(36px, 5.2vw, 68px);
    line-height: 1.03;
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
    max-width: 46ch;
    font-size: var(--sn-small);
    line-height: 1.5;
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

  .group + .group {
    margin-top: 30px;
  }

  .group-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .group-head h2 {
    font-size: clamp(22px, 2.4vw, 30px);
  }

  .group-head .sn-mono {
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .cards {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .card {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    transition: border-color 0.2s, transform 0.25s var(--sn-ease);
    overflow: hidden;
  }

  .card:hover {
    border-color: var(--sn-ink);
    transform: translateY(-2px);
  }

  .thumb {
    position: relative;
    height: 250px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    overflow: hidden;
  }

  .thumb img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    transition: transform 0.5s var(--sn-ease);
  }

  .card:hover .thumb img {
    transform: scale(1.025);
  }

  .card-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 18px;
  }

  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .card-top .sn-mono {
    color: var(--sn-orange-ink);
    font-size: 10px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .card-top .sn-mono:last-child {
    color: var(--sn-dim);
  }

  .card h3 {
    margin: 14px 0 6px;
    font-size: clamp(21px, 2.2vw, 27px);
    line-height: 1.08;
  }

  .card p {
    flex: 1;
    margin-bottom: 14px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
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

  .how {
    display: grid;
    grid-template-columns: 0.8fr 1.2fr;
    gap: clamp(20px, 4vw, 50px);
    margin-top: 34px;
    padding: clamp(20px, 3vw, 30px);
    border: 1px solid var(--sn-ink);
    background: var(--sn-paper-2);
  }

  .how h2 {
    margin-top: 6px;
    font-size: clamp(24px, 3vw, 34px);
  }

  .how-steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
  }

  .how-steps div {
    padding-top: 10px;
    border-top: 1px solid var(--sn-grid-strong);
  }

  .how-steps .sn-mono {
    color: var(--sn-orange-ink);
  }

  .how-steps p {
    margin-top: 6px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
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
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .hero-stats {
      justify-content: start;
    }

    .how {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 760px) {
    .cards {
      grid-template-columns: 1fr;
    }

    .list-head {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .how-steps {
      grid-template-columns: 1fr;
    }

    .shown {
      width: 100%;
      margin-left: 0;
    }
  }
</style>
