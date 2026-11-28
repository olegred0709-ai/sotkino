<script lang="ts">
  import { onMount } from 'svelte';
  import {
    articleBySlug,
    articlesBySubject,
    nextArticle,
  } from '../lib/learning/theory';
  import { subjectById } from '../lib/data';
  import { tasksBySubject, tasksByTopic, TOTAL_TASKS } from '../lib/learning/tasks';
  import { href, showHomeSection, type SubjectId } from '../lib/router.svelte';
  import Icon from '../lib/components/Icon.svelte';
  import TaskWidget from '../lib/new/TaskWidget.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import Character from '../lib/new/Character.svelte';
  import MathGraphic from '../lib/new/MathGraphic.svelte';
  import PhysicsGraphic from '../lib/new/PhysicsGraphic.svelte';
  import InformaticsGraphic from '../lib/new/InformaticsGraphic.svelte';

  let { id, slug }: { id: SubjectId; slug: string } = $props();

  const article = $derived(articleBySlug(id, slug));
  const subject = $derived(subjectById(id));
  const task = $derived(
    article
      ? (tasksByTopic(id, article.taskTopic)[0] ?? tasksBySubject(id)[0])
      : tasksBySubject(id)[0],
  );
  const next = $derived(article ? nextArticle(article) : undefined);
  const siblings = $derived(
    article ? articlesBySubject(id).filter((item) => item.slug !== article.slug) : [],
  );

  let progress = $state(0);
  let articleEl = $state<HTMLElement>();
  let copied = $state('');

  function copyFormula(value: string, key: string): void {
    void navigator.clipboard?.writeText(value).catch(() => undefined);
    copied = key;
    window.setTimeout(() => (copied = ''), 1400);
  }

  function host(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  onMount(() => {
    const onScroll = () => {
      if (!articleEl) return;
      const rect = articleEl.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.5;
      const passed = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.3));
      progress = total > 0 ? Math.round((passed / total) * 100) : 0;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  const scrollTo = (sectionId: string): void => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
</script>

<svelte:head>
  <title>{article ? `${article.title} — Соткино` : 'Теория — Соткино'}</title>
  <meta name="description" content={article?.intro ?? 'Конспекты по подготовке к ЕГЭ.'} />
</svelte:head>

{#if article}
  <div class="read-progress" style:width="{progress}%"></div>

  <div class="page">
    <section class="hero">
      <div class="sn-container">
        <Crumbs
          items={[
            { label: 'Главная', href: href('/') },
            { label: 'Теория', href: href('/theory') },
            { label: subject?.name ?? 'Предмет', href: href(`/theory/${id}`) },
            { label: article.title },
          ]}
        />

        <div class="hero-grid">
          <div class="hero-copy">
            <span class="sn-label">{article.kicker}</span>
            <h1>{article.title}</h1>
            <p class="intro">{article.intro}</p>
            <div class="meta">
              <span><Icon name="clock" size={13} /> {article.read}</span>
              <span><Icon name="chart" size={13} /> {article.level}</span>
              <span><Icon name="user" size={13} /> {article.author}</span>
              <span class="dim">{article.updated}</span>
            </div>
            <div class="hero-tags">
              {#each article.tags as tag (tag)}
                <span>{tag}</span>
              {/each}
            </div>
          </div>

          <div class="art">
            <div class="art-head">
              <span class="sn-mono">{subject?.name ?? id} / разбор</span>
              <span class="sn-mono">{article.sections.length} блоков</span>
            </div>
            <div class="art-graphic">
              {#if id === 'math'}<MathGraphic active />
              {:else if id === 'physics'}<PhysicsGraphic active />
              {:else}<InformaticsGraphic active />{/if}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="body">
      <div class="sn-container layout">
        <article bind:this={articleEl}>
          <div class="keypoints">
            <span class="sn-mono">главное</span>
            <ul>
              {#each article.keyPoints as point (point)}
                <li>{point}</li>
              {/each}
            </ul>
          </div>

          {#each article.sections as section, i (section.id)}
            <section class="block" id={section.id}>
              <div class="block-head">
                <span class="sn-mono">0{i + 1}</span>
                <h2>{section.h}</h2>
              </div>

              {#if section.p}
                {#each section.p as paragraph (paragraph)}
                  <p class="p">{paragraph}</p>
                {/each}
              {/if}

              {#if section.formula}
                <div class="formula">
                  <span class="mono">{section.formula}</span>
                  <button
                    class="copy"
                    aria-label={copied === section.id ? 'Формула скопирована' : 'Скопировать формулу'}
                    onclick={() => copyFormula(section.formula ?? '', section.id)}
                  >
                    <Icon name={copied === section.id ? 'check' : 'copy'} size={14} />
                  </button>
                </div>
              {/if}

              {#if section.formulas}
                <div class="formulas">
                  {#each section.formulas as formula, j (formula)}
                    {@const key = `${section.id}-${j}`}
                    <div class="formula">
                      <span class="mono">{formula}</span>
                      <button
                        class="copy"
                        aria-label={copied === key ? 'Формула скопирована' : 'Скопировать формулу'}
                        onclick={() => copyFormula(formula, key)}
                      >
                        <Icon name={copied === key ? 'check' : 'copy'} size={14} />
                      </button>
                    </div>
                  {/each}
                </div>
              {/if}

              {#if section.table}
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {#each section.table.head as cell, c (c)}
                          <th>{cell}</th>
                        {/each}
                      </tr>
                    </thead>
                    <tbody>
                      {#each section.table.rows as row, r (r)}
                        <tr>
                          {#each row as cell, c (c)}
                            <td>{cell}</td>
                          {/each}
                        </tr>
                      {/each}
                    </tbody>
                  </table>
                </div>
              {/if}

              {#if section.list}
                <ul class="list">
                  {#each section.list as item (item)}
                    <li><span></span>{item}</li>
                  {/each}
                </ul>
              {/if}

              {#if section.note}
                <div class="note">
                  <span class="sn-mono">важно</span>
                  <p>{section.note}</p>
                </div>
              {/if}

              {#if section.code}
                <div class="code">
                  <div class="code-head">
                    <span class="sn-mono">{section.codeLang ?? 'код'}</span>
                    <span class="sn-mono">пример</span>
                  </div>
                  <pre><code>{section.code}</code></pre>
                </div>
              {/if}

              {#if section.steps}
                <div class="steps">
                  {#each section.steps as step, j (step)}
                    <div class="step"><span class="sn-mono">0{j + 1}</span><p>{step}</p></div>
                  {/each}
                  {#if section.finish}
                    <p class="finish">{section.finish}</p>
                  {/if}
                </div>
              {/if}

              {#if section.task && task}
                <div class="check-task">
                  <TaskWidget {task} />
                </div>
              {/if}
            </section>
          {/each}

          <section class="sources" id="sources">
            <div class="block-head">
              <span class="sn-mono">→</span>
              <h2>Источники</h2>
            </div>
            <p class="sources-lead">
              Материал сверен с официальными документами ФИПИ и указанными энциклопедическими статьями. Ссылки открываются в новой вкладке.
            </p>
            <ul class="source-list">
              {#each article.sources as source (source.url)}
                <li>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
                  <span class="sn-mono">{host(source.url)}</span>
                </li>
              {/each}
            </ul>
          </section>

          <div class="article-footer">
            <div>
              <span class="sn-label">тема закрыта?</span>
              <p>Закрепи её заданиями — тренажёр подберёт задачи по теме «{article.taskTopic}».</p>
            </div>
            <Button arrow href={href(`/trainer/${id}`)}>К заданиям</Button>
          </div>

          {#if next}
            <a class="next" href={href(`/theory/${next.subject}/${next.slug}`)}>
              <span class="sn-mono">следующий конспект</span>
              <strong>{next.title} →</strong>
              <span>{next.read} чтения · {next.level}</span>
            </a>
          {/if}
        </article>

        <aside class="side">
          <div class="toc">
            <div class="between"><h3>Содержание</h3><span class="sn-mono">{progress}%</span></div>
            <div class="toc-track"><span style:width="{progress}%"></span></div>
            <nav>
              {#each article.sections as section, i (section.id)}
                <button onclick={() => scrollTo(section.id)}><span class="sn-mono">0{i + 1}</span>{section.h}</button>
              {/each}
              <button onclick={() => scrollTo('sources')}><span class="sn-mono">→</span>Источники</button>
            </nav>
          </div>

          <div class="coach">
            <Character pose="wave" width={82} label="Персонаж Соткино" />
            <div>
              <strong>Не понял?</strong>
              <p>Перечитай блок или посмотри частые вопросы — там коротко о главном.</p>
              <button class="coach-link" onclick={() => void showHomeSection('support')}>Задать вопрос →</button>
            </div>
          </div>

          {#if siblings.length > 0}
            <div class="related">
              <h3>Другие разборы</h3>
              {#each siblings as other (other.slug)}
                <a href={href(`/theory/${other.subject}/${other.slug}`)}>
                  <span>{other.title}</span>
                  <span>→</span>
                </a>
              {/each}
            </div>
          {/if}

          <div class="side-cta">
            <span class="sn-mono">{TOTAL_TASKS} заданий в банке</span>
            <p>С проверкой, разбором и сохранением прогресса.</p>
            <Button size="sm" href={href('/trainer')}>В тренажёр</Button>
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
    <Button arrow href={href('/theory')}>Все конспекты</Button>
  </div>
{/if}

<style>
  .read-progress {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 70;
    height: 2px;
    background: var(--sn-orange);
    transition: width 0.15s linear;
  }

  .hero {
    padding: 26px 0 38px;
    border-bottom: 1px solid var(--sn-grid);
    background: var(--sn-paper);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.25fr 0.75fr;
    gap: clamp(24px, 4vw, 54px);
    align-items: center;
    margin-top: 26px;
  }

  .hero-copy h1 {
    max-width: 860px;
    margin: 12px 0 14px;
    font-size: clamp(34px, 4.5vw, 57px);
    line-height: 1.08;
  }

  .intro {
    max-width: 64ch;
    font-size: 17px;
    line-height: 1.6;
    color: var(--sn-muted);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 20px;
    padding-top: 14px;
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

  .hero-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 14px;
  }

  .hero-tags span {
    padding: 3px 7px;
    border: 1px solid var(--sn-grid);
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
  }

  .art {
    justify-self: end;
    width: min(100%, 400px);
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .art-head {
    display: flex;
    justify-content: space-between;
    padding: 10px 13px;
    border-bottom: 1px solid var(--sn-grid);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .art-graphic {
    height: 220px;
    padding: 10px;
  }

  .body {
    padding: 40px 0 30px;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: clamp(28px, 4vw, 60px);
    align-items: start;
  }

  .layout > article {
    min-width: 0;
  }

  .keypoints {
    display: grid;
    grid-template-columns: 82px 1fr;
    gap: 16px;
    margin-bottom: 32px;
    padding: 18px;
    border: 1px solid var(--sn-ink);
    background: var(--sn-paper-2);
  }

  .keypoints .sn-mono {
    padding-top: 3px;
    color: var(--sn-orange-ink);
  }

  .keypoints ul {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .keypoints li {
    position: relative;
    padding-left: 16px;
    font-size: var(--sn-text);
    line-height: 1.5;
  }

  .keypoints li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 8px;
    width: 6px;
    height: 6px;
    background: var(--sn-orange);
  }

  .block {
    padding-bottom: 34px;
    margin-bottom: 34px;
    border-bottom: 1px solid var(--sn-grid);
    scroll-margin-top: 110px;
  }

  .block:last-of-type {
    border-bottom: 0;
  }

  .block-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 16px;
  }

  .block-head .sn-mono {
    color: var(--sn-ink);
    font-size: var(--sn-small);
  }

  .block h2 {
    font-size: clamp(26px, 2.8vw, 36px);
    line-height: 1.05;
  }

  .p {
    margin-bottom: 12px;
    max-width: 68ch;
    font-size: 17px;
    line-height: 1.65;
    color: var(--sn-ink-2);
  }

  .formula {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    min-width: 0;
    max-width: 100%;
    margin: 16px 0;
    padding: 15px 18px;
    border: 1px solid var(--sn-grid-strong);
    background: var(--sn-white);
    overflow-x: auto;
  }

  .formulas .formula:first-child {
    margin-top: 20px;
  }

  .formula .mono {
    font-family: var(--sn-mono);
    font-size: clamp(13px, 1.6vw, 17px);
    color: var(--sn-ink);
    white-space: nowrap;
  }

  .copy {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    flex: none;
    border: 1px solid var(--sn-grid);
    background: transparent;
    color: var(--sn-muted);
    cursor: pointer;
    transition: all 0.2s;
  }

  .copy:hover {
    border-color: var(--sn-orange);
    color: var(--sn-orange-ink);
  }

  .table-wrap {
    margin: 20px 0;
    overflow-x: auto;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--sn-small);
  }

  th,
  td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--sn-grid);
    text-align: left;
    vertical-align: top;
  }

  th {
    background: var(--sn-paper-2);
    font-family: var(--sn-mono);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--sn-muted);
  }

  tr:last-child td {
    border-bottom: 0;
  }

  td:first-child {
    color: var(--sn-ink);
    font-weight: 500;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 18px 0;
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

  .note {
    display: flex;
    gap: 14px;
    margin: 20px 0;
    padding: 14px 16px;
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
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .code {
    margin: 20px 0;
    border: 1px solid var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
    overflow: hidden;
  }

  .code-head {
    display: flex;
    justify-content: space-between;
    padding: 9px 14px;
    border-bottom: 1px solid rgba(247, 246, 242, 0.18);
    color: rgba(247, 246, 242, 0.62);
  }

  .code pre {
    margin: 0;
    padding: 16px;
    overflow-x: auto;
  }

  .code code {
    font-family: var(--sn-mono);
    font-size: 13px;
    line-height: 1.65;
    white-space: pre;
  }

  .steps {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 18px;
  }

  .step {
    display: flex;
    gap: 12px;
    padding: 12px 14px;
    border: 1px solid var(--sn-grid);
  }

  .step .sn-mono {
    flex: none;
    color: var(--sn-dim);
    font-size: var(--sn-small);
    padding-top: 2px;
  }

  .step p {
    font-size: var(--sn-text);
    line-height: 1.5;
  }

  .finish {
    margin-top: 6px;
    padding: 12px 14px;
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-size: var(--sn-text);
  }

  .check-task {
    margin-top: 20px;
    padding: 20px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .sources {
    padding: 22px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    scroll-margin-top: 110px;
  }

  .sources .block-head {
    margin-bottom: 10px;
  }

  .sources h2 {
    font-size: clamp(22px, 2.4vw, 30px);
  }

  .sources-lead {
    max-width: 70ch;
    margin-bottom: 14px;
    font-size: var(--sn-small);
    line-height: 1.55;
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
    padding: 9px 0;
    border-top: 1px dashed var(--sn-grid-strong);
  }

  .source-list a {
    font-size: var(--sn-text);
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

  .article-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-top: 24px;
    padding: 20px;
    border: 1px solid var(--sn-ink);
  }

  .article-footer p {
    margin-top: 6px;
    font-size: var(--sn-text);
    color: var(--sn-muted);
  }

  .next {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 10px;
    padding: 18px 20px;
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
    font-size: clamp(18px, 2vw, 24px);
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
  .coach,
  .related,
  .side-cta {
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

  .toc h3,
  .related h3 {
    font-family: var(--sn-body);
    font-size: var(--sn-text);
    font-weight: 600;
  }

  .toc .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .toc-track {
    height: 2px;
    margin: 10px 0;
    background: var(--sn-grid);
  }

  .toc-track span {
    display: block;
    height: 100%;
    background: var(--sn-orange);
    transition: width 0.2s;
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
    font-size: var(--sn-small);
    color: var(--sn-dim);
    padding-top: 1px;
  }

  .coach {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding-bottom: 10px;
  }

  .coach :global(.sn-character) {
    width: 82px;
    height: auto;
    flex: none;
  }

  .coach > div {
    min-width: 0;
    flex: 1;
  }

  .coach strong {
    font-size: var(--sn-text);
  }

  .coach p {
    margin: 4px 0 6px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .coach-link {
    padding: 0;
    border: 0;
    background: none;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-orange-ink);
    cursor: pointer;
  }

  .coach-link:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .related {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .related h3 {
    margin-bottom: 8px;
  }

  .related a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 0;
    border-top: 1px dashed var(--sn-grid);
    font-size: var(--sn-small);
    color: var(--sn-ink-2);
    transition: color 0.2s;
  }

  .related a:hover {
    color: var(--sn-orange-ink);
  }

  .side-cta .sn-mono {
    font-size: var(--sn-small);
    color: var(--sn-orange-ink);
  }

  .side-cta p {
    margin: 5px 0 10px;
    font-size: var(--sn-small);
    line-height: 1.45;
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
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .art {
      display: none;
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

  @media (max-width: 640px) {
    .body {
      padding-top: 28px;
    }

    .keypoints {
      grid-template-columns: 1fr;
      gap: 8px;
    }

    .block {
      padding-bottom: 26px;
      margin-bottom: 26px;
    }

    .side {
      grid-template-columns: 1fr;
    }

    .toc {
      grid-row: auto;
    }

    .coach {
      flex-direction: column;
      align-items: flex-start;
    }

    .article-footer {
      flex-direction: column;
      align-items: flex-start;
    }

    .formula {
      flex-wrap: wrap;
    }

    .formula .mono {
      white-space: normal;
      font-size: var(--sn-text);
    }

    .copy {
      margin-left: auto;
    }

    .source-list li {
      flex-direction: column;
      gap: 3px;
    }
  }
</style>
