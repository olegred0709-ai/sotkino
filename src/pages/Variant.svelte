<script lang="ts">
  import { onMount } from 'svelte';
  import { SUBJECTS, subjectById } from '../lib/data';
  import type { Task } from '../lib/learning/tasks';
  import { tasksBySubject } from '../lib/learning/tasks';
  import {
    formatVariant,
    newVariantNumber,
    setVariant,
  } from '../lib/learning/progress.svelte';
  import TaskRunner from '../lib/learning/TaskRunner.svelte';
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import { href, navigate, type SubjectId } from '../lib/router.svelte';

  let { number, subject }: { number: string; subject: SubjectId } = $props();

  const EXAM_SECONDS = 30 * 60;

  let started = $state(false);
  let nonce = $state(0);

  const info = $derived(subjectById(subject));
  const formatted = $derived(formatVariant(number));

  const hash = (value: string): number => {
    let h = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  const rng = (seed: number): (() => number) => {
    let state = seed;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const queue = $derived.by((): Task[] => {
    void nonce;
    const pool = [...tasksBySubject(subject)];
    const random = rng(hash(`${number}:${subject}`));
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const a = pool[i];
      const b = pool[j];
      if (a && b) {
        pool[i] = b;
        pool[j] = a;
      }
    }
    return pool.slice(0, Math.min(8, pool.length));
  });

  onMount(() => {
    setVariant(number, subject);
  });

  const start = (): void => {
    started = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
</script>

<svelte:head>
  <title>Вариант № {formatted} — Соткино</title>
  <meta name="description" content={`Пробник по предмету «${info?.name ?? ''}»: ${queue.length} заданий с таймером и разбором.`} />
</svelte:head>

<div class="page">
  {#if !started}
    <section class="top">
      <div class="sn-container">
        <Crumbs
          items={[
            { label: 'Главная', href: href('/') },
            { label: 'Тренажёр', href: href('/trainer') },
            { label: `Вариант № ${formatted}` },
          ]}
        />

        <div class="hero-grid">
          <div class="copy">
            <span class="sn-label">Пробник · {info?.name ?? 'предмет'}</span>
            <h1>Вариант № {formatted}</h1>
            <p class="intro">
              Мини-вариант из {queue.length} заданий с таймером. Номер сохранён в этом браузере — можно вернуться к нему позже.
            </p>

            <div class="meta">
              <div><span class="sn-mono">заданий</span><strong>{queue.length}</strong></div>
              <div><span class="sn-mono">время</span><strong>30 мин</strong></div>
              <div><span class="sn-mono">подсказки</span><strong>нет</strong></div>
              <div><span class="sn-mono">разбор</span><strong>после</strong></div>
            </div>

            <div class="actions">
              <Button size="lg" arrow onclick={start}>Начать вариант</Button>
              <button class="new-number" onclick={() => navigate(`/variant/${newVariantNumber()}/${subject}`)}>
                Другой номер
              </button>
            </div>

            <div class="switch">
              <span class="sn-mono">предмет</span>
              {#each SUBJECTS as item (item.id)}
                <a class="chip" class:active={item.id === subject} href={href(`/variant/${number}/${item.id}`)}>
                  {item.name}
                </a>
              {/each}
            </div>
          </div>

          <aside class="rules">
            <div class="rules-head">
              <span class="sn-mono">как проходит</span>
              <span class="rules-num sn-mono">30 мин</span>
            </div>
            <ol>
              <li><span>01</span><p>Отвечай по порядку. Вернуться к пропущенному можно кнопкой «Следующее» — но не назад.</p></li>
              <li><span>02</span><p>Подсказок нет: так видно реальный уровень, а не подсказанный.</p></li>
              <li><span>03</span><p>Правильные ответы и разбор откроются только после завершения.</p></li>
              <li><span>04</span><p>Результат сохранится в прогрессе этого браузера.</p></li>
            </ol>
            <div class="rules-note">
              <span class="sn-mono">важно</span>
              <p>Это мини-вариант: {queue.length} заданий вместо полного экзамена. Он нужен, чтобы проверить себя за полчаса.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  {:else}
    <section class="exam-top">
      <div class="sn-container exam-head">
        <div>
          <span class="sn-label">Пробник · {info?.name ?? 'предмет'}</span>
          <h1>Вариант № {formatted}</h1>
        </div>
        <button class="leave" onclick={() => navigate(`/trainer/${subject}`)}>Выйти в тренажёр</button>
      </div>
    </section>

    <section class="exam-body">
      <div class="sn-container exam-wrap">
        {#key nonce}
          <TaskRunner
            tasks={queue}
            mode="exam"
            seconds={EXAM_SECONDS}
            title="вариант № {formatted}"
            onrestart={() => (nonce += 1)}
            onexit={() => navigate(`/trainer/${subject}`)}
            exitLabel="К тренажёру"
          />
        {/key}
      </div>
    </section>
  {/if}
</div>

<style>
  .page {
    padding-bottom: 30px;
  }

  .top {
    padding: 26px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: clamp(24px, 4vw, 54px);
    align-items: start;
    padding: clamp(28px, 4vw, 48px) 0 clamp(30px, 4vw, 46px);
  }

  h1 {
    margin: 10px 0 12px;
    font-size: clamp(34px, 5vw, 58px);
    line-height: 1.02;
    letter-spacing: -0.06em;
  }

  .intro {
    max-width: 52ch;
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 22px;
    margin-top: 24px;
    padding-top: 16px;
    border-top: 1px solid var(--sn-grid);
  }

  .meta span {
    display: block;
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .meta strong {
    display: block;
    margin-top: 2px;
    font-family: var(--sn-display);
    font-size: 18px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  .actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px 20px;
    margin-top: 26px;
  }

  .new-number {
    padding: 6px 0;
    border: 0;
    background: none;
    color: var(--sn-muted);
    font-size: var(--sn-small);
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 4px;
    cursor: pointer;
  }

  .new-number:hover {
    color: var(--sn-ink);
  }

  .switch {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 24px;
  }

  .switch .sn-mono {
    margin-right: 4px;
    color: var(--sn-dim);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .chip {
    padding: 6px 11px;
    border: 1px solid var(--sn-grid);
    color: var(--sn-muted);
    font-size: var(--sn-small);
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

  .rules {
    border: 1px solid var(--sn-ink);
    background:
      linear-gradient(rgba(218, 217, 211, 0.45) 1px, transparent 1px) 0 0 / 100% 30px,
      var(--sn-white);
    padding: 18px;
  }

  .rules-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .rules-head .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .rules-num {
    color: var(--sn-dim) !important;
    letter-spacing: 0.04em !important;
  }

  .rules ol {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin: 6px 0 0;
    padding: 0;
    list-style: none;
  }

  .rules li {
    display: flex;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px dashed var(--sn-grid);
  }

  .rules li:last-child {
    border-bottom: 0;
  }

  .rules li span {
    flex: none;
    padding-top: 1px;
    font-family: var(--sn-mono);
    font-size: var(--sn-small);
    color: var(--sn-dim);
  }

  .rules li p {
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .rules-note {
    margin-top: 8px;
    padding: 10px 12px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
  }

  .rules-note .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .rules-note p {
    margin-top: 3px;
    font-size: var(--sn-small);
    line-height: 1.45;
    color: var(--sn-muted);
  }

  .exam-top {
    padding: 22px 0 16px;
    border-bottom: 1px solid var(--sn-grid);
  }

  .exam-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
  }

  .exam-head h1 {
    margin: 6px 0 0;
    font-size: clamp(24px, 3vw, 34px);
  }

  .leave {
    flex: none;
    padding: 7px 0;
    border: 0;
    background: none;
    color: var(--sn-muted);
    font-size: var(--sn-small);
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
  }

  .leave:hover {
    color: var(--sn-ink);
  }

  .exam-body {
    padding: 22px 0 30px;
  }

  .exam-wrap {
    max-width: 900px;
  }

  @media (max-width: 900px) {
    .hero-grid {
      grid-template-columns: 1fr;
    }

    .rules {
      max-width: 560px;
    }
  }

  @media (max-width: 600px) {
    .exam-head {
      flex-direction: column;
      align-items: flex-start;
    }

    .meta {
      gap: 16px;
    }
  }
</style>
