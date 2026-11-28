<script lang="ts">
  import { noteBySlug, notesBySubject } from '../lib/learning/notes';
  import { subjectById } from '../lib/data';
  import { href, type SubjectId } from '../lib/router.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import Icon from '../lib/components/Icon.svelte';

  let { subject, slug }: { subject: SubjectId; slug: string } = $props();

  const note = $derived(noteBySlug(subject, slug));
  const subjectInfo = $derived(subjectById(subject));
  const siblings = $derived(notesBySubject(subject));
  const index = $derived(note ? siblings.findIndex((item) => item.slug === note.slug) : -1);
  const next = $derived(index >= 0 ? siblings[index + 1] : undefined);

  let copied = $state('');
  let pngBusy = $state(false);

  function copyValue(value: string, key: string): void {
    void navigator.clipboard?.writeText(value).catch(() => undefined);
    copied = key;
    window.setTimeout(() => (copied = ''), 1400);
  }

  function printNote(): void {
    window.print();
  }

  async function downloadPng(): Promise<void> {
    if (!note || pngBusy) return;
    pngBusy = true;
    try {
      const image = new Image();
      image.src = note.image;
      await image.decode();
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = 1400 * scale;
      canvas.height = 1980 * scale;
      const context = canvas.getContext('2d');
      if (!context) return;
      context.fillStyle = '#F7F6F2';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sotkino-${note.slug}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      pngBusy = false;
    }
  }

  function host(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  const scrollTo = (id: string): void => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
</script>

<svelte:head>
  <title>{note ? `${note.title} — конспект — Соткино` : 'Конспекты — Соткино'}</title>
  <meta name="description" content={note?.subtitle ?? 'Конспекты-шпаргалки для подготовки к ЕГЭ.'} />
</svelte:head>

{#if note}
  <div class="page">
    <section class="hero">
      <div class="sn-container">
        <Crumbs
          items={[
            { label: 'Главная', href: href('/') },
            { label: 'Конспекты', href: href('/notes') },
            { label: subjectInfo?.name ?? subject, href: href(`/notes/${subject}`) },
            { label: note.title },
          ]}
        />

        <div class="hero-grid">
          <div>
            <span class="sn-label">{note.kicker}</span>
            <h1>{note.title}</h1>
            <p class="lead">{note.subtitle}</p>
            <div class="meta">
              <span><Icon name="clock" size={13} /> {note.read}</span>
              <span><Icon name="chart" size={13} /> {note.blocks.length} блоков</span>
              <span><Icon name="user" size={13} /> Редакция Соткино</span>
              <span class="dim">{note.updated}</span>
            </div>
            <div class="actions">
              <Button size="sm" variant="ghost" href={href(`/theory/${subject}`)}>Подробная теория</Button>
              <Button size="sm" variant="ghost" href={href(`/trainer/${subject}`)}>К заданиям</Button>
            </div>
          </div>
          <div class="tags">
            {#each note.tags as tag (tag)}
              <span>{tag}</span>
            {/each}
          </div>
        </div>
      </div>
    </section>

  <section class="poster-section" aria-labelledby="poster-title">
    <div class="sn-container">
      <div class="poster-head">
        <div>
          <span class="sn-label">конспект-картинка</span>
          <h2 id="poster-title">Готовый постер</h2>
          <p>Одна страница со всеми формулами. Можно скачать PNG или SVG, открыть отдельно и распечатать.</p>
        </div>
        <div class="poster-actions">
          <Button size="sm" arrow onclick={downloadPng} disabled={pngBusy}>{pngBusy ? 'Готовим PNG…' : 'Скачать PNG'}</Button>
          <a class="poster-link" href={note.image} download={`sotkino-${note.slug}.svg`}>Скачать SVG</a>
          <a class="poster-link" href={note.image} target="_blank" rel="noopener noreferrer">Открыть картинку</a>
          <Button size="sm" variant="ghost" onclick={printNote}>Распечатать</Button>
        </div>
      </div>

      <figure class="poster-frame">
        <img src={note.image} alt={`Конспект-картинка: ${note.title}. ${note.subtitle}`} />
        <figcaption class="sn-mono">SVG · 1400 × 1980 · по материалам ФИПИ-2026</figcaption>
      </figure>
    </div>
  </section>

  <section class="body">
    <div class="sn-container layout">
      <article class="sheet">
        <div class="text-head">
          <span class="sn-label">текстовая версия</span>
          <h2>Тот же конспект текстом</h2>
        </div>
        <p class="intro">{note.intro}</p>

          {#each note.blocks as block, i (block.id)}
            <section class="block" id={block.id}>
              <div class="block-head">
                <span class="sn-mono">0{i + 1}</span>
                <h2>{block.h}</h2>
              </div>

              {#if block.intro}
                <p class="p">{block.intro}</p>
              {/if}

              {#if block.rows}
                <div class="rows">
                  {#each block.rows as row, j (row.label)}
                    {@const key = `${block.id}-row-${j}`}
                    <div class="row">
                      <span class="row-label">{row.label}</span>
                      <div class="row-value">
                        <span class="mono">{row.value}</span>
                        {#if row.note}<small>{row.note}</small>{/if}
                      </div>
                      <button
                        class="copy"
                        aria-label={copied === key ? 'Скопировано' : `Скопировать: ${row.label}`}
                        onclick={() => copyValue(row.value, key)}
                      >
                        <Icon name={copied === key ? 'check' : 'copy'} size={13} />
                      </button>
                    </div>
                  {/each}
                </div>
              {/if}

              {#if block.formulas}
                <div class="formulas">
                  {#each block.formulas as formula, j (formula)}
                    {@const key = `${block.id}-formula-${j}`}
                    <div class="formula">
                      <span class="mono">{formula}</span>
                      <button
                        class="copy"
                        aria-label={copied === key ? 'Формула скопирована' : 'Скопировать формулу'}
                        onclick={() => copyValue(formula, key)}
                      >
                        <Icon name={copied === key ? 'check' : 'copy'} size={13} />
                      </button>
                    </div>
                  {/each}
                </div>
              {/if}

              {#if block.list}
                <ul class="list">
                  {#each block.list as item (item)}
                    <li><span></span>{item}</li>
                  {/each}
                </ul>
              {/if}

              {#if block.steps}
                <div class="steps">
                  {#each block.steps as step, j (step)}
                    <div class="step"><span class="sn-mono">0{j + 1}</span><p>{step}</p></div>
                  {/each}
                </div>
              {/if}

              {#if block.note}
                <div class="note">
                  <span class="sn-mono">важно</span>
                  <p>{block.note}</p>
                </div>
              {/if}
            </section>
          {/each}

          <section class="block mistakes" id="mistakes">
            <div class="block-head">
              <span class="sn-mono">!</span>
              <h2>Частые ошибки</h2>
            </div>
            <ul class="list">
              {#each note.mistakes as mistake (mistake)}
                <li><span></span>{mistake}</li>
              {/each}
            </ul>
          </section>

          <section class="sources" id="sources">
            <div class="block-head">
              <span class="sn-mono">→</span>
              <h2>Источники</h2>
            </div>
            <p class="sources-lead">
              Формулы и правила сверены с материалами ФИПИ-2026 и указанными статьями. Ссылки открываются в новой вкладке.
            </p>
            <ul class="source-list">
              {#each note.sources as source (source.url)}
                <li>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
                  <span class="sn-mono">{host(source.url)}</span>
                </li>
              {/each}
            </ul>
          </section>

          <div class="sheet-footer">
            <div>
              <span class="sn-label">проверь себя</span>
              <p>Формулы запомнились только после задач. Откройте тренажёр и решите несколько заданий по теме.</p>
            </div>
            <Button arrow href={href(`/trainer/${subject}`)}>Решать</Button>
          </div>

          {#if next}
            <a class="next" href={href(`/notes/${next.subject}/${next.slug}`)}>
              <span class="sn-mono">следующий конспект</span>
              <strong>{next.title} →</strong>
              <span>{next.read} · {next.blocks.length} блоков</span>
            </a>
          {/if}
        </article>

        <aside class="side">
          <div class="toc">
            <h3>Содержание</h3>
            <nav>
              {#each note.blocks as block, i (block.id)}
                <button onclick={() => scrollTo(block.id)}><span class="sn-mono">0{i + 1}</span>{block.h}</button>
              {/each}
              <button onclick={() => scrollTo('mistakes')}><span class="sn-mono">!</span>Частые ошибки</button>
              <button onclick={() => scrollTo('sources')}><span class="sn-mono">→</span>Источники</button>
            </nav>
          </div>

          <div class="side-card">
            <span class="sn-mono">другие конспекты</span>
            {#each siblings as other (other.slug)}
              {#if other.slug !== note.slug}
                <a href={href(`/notes/${other.subject}/${other.slug}`)}>
                  <span>{other.title}</span>
                  <span>→</span>
                </a>
              {/if}
            {/each}
            <a class="all" href={href('/notes')}>Все конспекты →</a>
          </div>

          <div class="side-card tip">
            <span class="sn-mono">лайфхак</span>
            <p>Распечатайте конспект и отметьте маркером формулы, которые забываете. Перед экзаменом повторяйте только их.</p>
          </div>
        </aside>
      </div>
    </section>
  </div>
{:else}
  <div class="sn-container missing">
    <span class="sn-label">404</span>
    <h1>Конспект не найден</h1>
    <p>Возможно, ссылка устарела. Откройте список конспектов и выберите тему заново.</p>
    <Button arrow href={href('/notes')}>Все конспекты</Button>
  </div>
{/if}

<style>
  .poster-section {
    padding: 30px 0 38px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper);
  }

  .poster-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 18px;
  }

  .poster-head h2 {
    margin: 6px 0 6px;
    font-size: clamp(24px, 3vw, 34px);
  }

  .poster-head p {
    max-width: 54ch;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .poster-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px 16px;
    flex: none;
  }

  .poster-link {
    padding: 8px 0;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.04em;
    color: var(--sn-muted);
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 4px;
    transition: color 0.2s;
  }

  .poster-link:hover {
    color: var(--sn-orange-ink);
    text-decoration-color: currentColor;
  }

  .poster-frame {
    max-width: 940px;
    margin: 0 auto;
    border: 1px solid var(--sn-grid-strong);
    background: #ffffff;
  }

  .poster-frame img {
    display: block;
    width: 100%;
    height: auto;
  }

  .poster-frame figcaption {
    padding: 8px 12px;
    border-top: 1px solid var(--sn-grid);
    color: var(--sn-dim);
    font-size: 10px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .text-head {
    margin-bottom: 14px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .text-head h2 {
    margin-top: 6px;
    font-size: clamp(22px, 2.6vw, 30px);
  }

  .hero {
    padding: 26px 0 34px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 28px;
    align-items: end;
    margin-top: 24px;
  }

  .hero h1 {
    max-width: 900px;
    margin: 10px 0 12px;
    font-size: clamp(34px, 4.6vw, 58px);
    line-height: 1.06;
  }

  .lead {
    max-width: 64ch;
    font-size: 17px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 18px;
    padding-top: 12px;
    border-top: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-muted);
  }

  .meta span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .meta .dim {
    color: var(--sn-dim);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 18px;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 5px;
    max-width: 260px;
  }

  .tags span {
    padding: 4px 8px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
  }

  .body {
    padding: 38px 0 30px;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: clamp(26px, 4vw, 56px);
    align-items: start;
  }

  .sheet {
    min-width: 0;
  }

  .intro {
    max-width: 68ch;
    margin-bottom: 28px;
    font-size: 17px;
    line-height: 1.65;
    color: var(--sn-ink-2);
  }

  .block {
    padding-bottom: 28px;
    margin-bottom: 28px;
    border-bottom: 1px solid var(--sn-grid);
    scroll-margin-top: 110px;
  }

  .block-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 12px;
  }

  .block-head .sn-mono {
    color: var(--sn-ink);
    font-size: var(--sn-small);
  }

  .block h2 {
    font-size: clamp(24px, 2.6vw, 32px);
    line-height: 1.08;
  }

  .p {
    max-width: 68ch;
    margin-bottom: 10px;
    font-size: 16px;
    line-height: 1.6;
    color: var(--sn-ink-2);
  }

  .rows {
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .row {
    display: grid;
    grid-template-columns: minmax(120px, 0.42fr) minmax(0, 1fr) 28px;
    gap: 14px;
    align-items: center;
    padding: 11px 14px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .row:last-child {
    border-bottom: 0;
  }

  .row-label {
    font-size: var(--sn-small);
    line-height: 1.4;
    color: var(--sn-muted);
  }

  .row-value {
    min-width: 0;
  }

  .mono {
    font-family: var(--sn-mono);
    font-size: 13px;
    line-height: 1.5;
    color: var(--sn-ink);
    overflow-wrap: anywhere;
  }

  .row-value small {
    display: block;
    margin-top: 3px;
    font-size: 11px;
    line-height: 1.4;
    color: var(--sn-dim);
  }

  .formulas {
    display: grid;
    grid-template-columns: 1fr;
    gap: 4px;
    margin-top: 10px;
  }

  .formula {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    overflow-x: auto;
  }

  .formula .mono {
    white-space: nowrap;
  }

  .copy {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    flex: none;
    border: 1px solid var(--sn-grid);
    background: transparent;
    color: var(--sn-dim);
    cursor: pointer;
    transition: all 0.2s;
  }

  .copy:hover {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 9px;
    margin: 14px 0;
    padding: 0;
    list-style: none;
  }

  .list li {
    display: flex;
    gap: 10px;
    font-size: 14px;
    line-height: 1.55;
    color: var(--sn-ink-2);
  }

  .list li span {
    width: 6px;
    height: 6px;
    flex: none;
    margin-top: 8px;
    background: var(--sn-orange);
  }

  .steps {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 10px;
  }

  .step {
    display: flex;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid var(--sn-grid);
  }

  .step .sn-mono {
    flex: none;
    padding-top: 1px;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .step p {
    font-size: var(--sn-small);
    line-height: 1.5;
  }

  .note {
    display: flex;
    gap: 14px;
    margin: 14px 0 0;
    padding: 12px 14px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
  }

  .note .sn-mono {
    flex: none;
    padding-top: 2px;
    color: var(--sn-ink);
    font-size: var(--sn-small);
  }

  .note p {
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .mistakes {
    border-bottom: 0;
  }

  .sources {
    padding: 20px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    scroll-margin-top: 110px;
  }

  .sources .block-head {
    margin-bottom: 8px;
  }

  .sources h2 {
    font-size: clamp(20px, 2.2vw, 26px);
  }

  .sources-lead {
    max-width: 70ch;
    margin-bottom: 10px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .source-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .source-list li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding: 8px 0;
    border-top: 1px dashed var(--sn-grid-strong);
  }

  .source-list a {
    font-size: var(--sn-small);
    line-height: 1.4;
    color: var(--sn-ink);
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 3px;
  }

  .source-list a:hover {
    color: var(--sn-orange-ink);
    text-decoration-color: currentColor;
  }

  .source-list .sn-mono {
    flex: none;
    color: var(--sn-dim);
    font-size: 10px;
  }

  .sheet-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-top: 22px;
    padding: 18px 20px;
    border: 1px solid var(--sn-ink);
  }

  .sheet-footer p {
    max-width: 52ch;
    margin-top: 6px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .next {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 10px;
    padding: 16px 18px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    transition: border-color 0.2s;
  }

  .next:hover {
    border-color: var(--sn-ink);
  }

  .next .sn-mono {
    color: var(--sn-dim);
  }

  .next strong {
    font-family: var(--sn-display);
    font-size: clamp(18px, 2vw, 22px);
    letter-spacing: -0.03em;
  }

  .next > span:last-child {
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toc,
  .side-card {
    padding: 15px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .toc h3 {
    font-family: var(--sn-body);
    font-size: var(--sn-text);
    font-weight: 600;
    margin-bottom: 8px;
  }

  .toc nav {
    display: flex;
    flex-direction: column;
  }

  .toc button {
    display: flex;
    gap: 8px;
    padding: 6px 0;
    border: 0;
    background: none;
    text-align: left;
    font-size: var(--sn-small);
    line-height: 1.35;
    color: var(--sn-muted);
    cursor: pointer;
  }

  .toc button:hover {
    color: var(--sn-orange-ink);
  }

  .toc button .sn-mono {
    flex: none;
    color: var(--sn-dim);
    padding-top: 1px;
  }

  .side-card {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .side-card > .sn-mono {
    margin-bottom: 6px;
    color: var(--sn-dim);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .side-card a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 0;
    border-top: 1px dashed var(--sn-grid);
    font-size: var(--sn-small);
    color: var(--sn-ink-2);
    transition: color 0.2s;
  }

  .side-card a:hover {
    color: var(--sn-orange-ink);
  }

  .side-card .all {
    border-top: 0;
    color: var(--sn-orange-ink);
    font-weight: 600;
  }

  .tip p {
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .missing {
    padding: 80px 0;
  }

  .missing h1 {
    margin: 10px 0;
    font-size: clamp(34px, 5vw, 60px);
  }

  .missing p {
    max-width: 50ch;
    margin-bottom: 20px;
    color: var(--sn-muted);
  }

  @media (max-width: 1000px) {
    .poster-head {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    .poster-actions {
      justify-content: flex-start;
    }

    .hero-grid {
      grid-template-columns: 1fr;
    }

    .tags {
      justify-content: flex-start;
      max-width: none;
    }

    .layout {
      grid-template-columns: 1fr;
    }

    .side {
      position: static;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .toc {
      grid-row: span 2;
    }
  }

  @media (max-width: 680px) {
    .row {
      grid-template-columns: 1fr 26px;
      gap: 4px 10px;
    }

    .row-label {
      grid-column: 1 / -1;
      color: var(--sn-dim);
    }

    .row-value {
      grid-column: 1;
    }

    .row .copy {
      grid-column: 2;
      grid-row: 2;
    }

    .side {
      grid-template-columns: 1fr;
    }

    .toc {
      grid-row: auto;
    }

    .sheet-footer {
      flex-direction: column;
      align-items: flex-start;
    }

    .source-list li {
      flex-direction: column;
      gap: 3px;
    }
  }

  @media print {
    :global(.sn-header),
    :global(.sn-footer) {
      display: none !important;
    }

    .hero,
    .poster-head,
    .body,
    .side,
    .actions,
    .tags,
    .copy,
    .sheet-footer,
    .next {
      display: none !important;
    }

    .poster-section {
      padding: 0;
      border: 0;
      background: #ffffff;
    }

    .poster-frame {
      max-width: none;
      margin: 0;
      border: 0;
    }

    .poster-frame img {
      width: 100%;
    }

    .poster-frame figcaption {
      display: none;
    }
  }
</style>
