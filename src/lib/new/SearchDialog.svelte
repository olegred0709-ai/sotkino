<script lang="ts">
  import { searchAll, QUICK_SEARCHES } from '../learning/search';
  import { navigate } from '../router.svelte';

  let { open = false, onclose }: { open?: boolean; onclose: () => void } = $props();

  let dialog: HTMLDialogElement;
  let inputEl: HTMLInputElement;
  let query = $state('');
  let active = $state(0);

  const results = $derived(searchAll(query));
  const hasQuery = $derived(query.trim().length > 0);

  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) {
      query = '';
      active = 0;
      dialog.showModal();
      window.setTimeout(() => inputEl?.focus(), 40);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  $effect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  });

  function close(): void {
    onclose();
  }

  function go(item: { href: string }): void {
    close();
    navigate(item.href);
  }

  function onInput(event: Event): void {
    query = (event.currentTarget as HTMLInputElement).value;
    active = 0;
  }

  function onKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length) active = Math.min(results.length - 1, active + 1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length) active = Math.max(0, active - 1);
      return;
    }
    if (event.key === 'Enter' && results[active]) {
      event.preventDefault();
      go(results[active]);
    }
  }
</script>

<dialog
  bind:this={dialog}
  class="search-dialog"
  aria-labelledby="search-title"
  onclose={close}
  onclick={(event) => event.target === dialog && close()}
  onkeydown={onKey}
>
  <div class="panel">
    <header class="head">
      <span class="search-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="10.8" cy="10.8" r="6.4" stroke="currentColor" stroke-width="1.6" />
          <path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </span>
      <h2 id="search-title" class="sr-only">Поиск по сайту</h2>
      <input
        bind:this={inputEl}
        class="query"
        type="search"
        placeholder="Тема, формула, задание…"
        autocomplete="off"
        spellcheck="false"
        value={query}
        oninput={onInput}
        aria-label="Поиск по теории, конспектам и заданиям"
      />
      <button class="x" type="button" onclick={close} aria-label="Закрыть поиск">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>
    </header>

    <div class="body">
      {#if !hasQuery}
        <div class="intro">
          <span class="sn-mono">быстрый переход</span>
          <p>Ищите по теории, конспектам, темам и банку заданий. Начните с популярного:</p>
          <div class="quick">
            {#each QUICK_SEARCHES as item (item.href)}
              <button class="quick-link" type="button" onclick={() => go(item)}>
                {item.label}
                <span>→</span>
              </button>
            {/each}
          </div>
        </div>
      {:else if results.length === 0}
        <div class="empty">
          <span class="sn-mono">ничего не найдено</span>
          <h3>Попробуйте другое слово</h3>
          <p>Например: «логарифм», «ток», «рекурсия», «вероятность» или «задание 5».</p>
        </div>
      {:else}
        <div class="count sn-mono">найдено {results.length}</div>
        <ul class="results">
          {#each results as item, i (item.id)}
            <li>
              <button
                class="result"
                class:active={i === active}
                type="button"
                onclick={() => go(item)}
                onmouseenter={() => (active = i)}
              >
                <span class="badge kind-{item.kind}">{item.badge}</span>
                <span class="copy">
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </span>
                <span class="arrow" aria-hidden="true">→</span>
              </button>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <footer class="foot">
      <span class="sn-mono"><kbd>↑</kbd><kbd>↓</kbd> выбрать</span>
      <span class="sn-mono"><kbd>Enter</kbd> открыть</span>
      <span class="sn-mono"><kbd>Esc</kbd> закрыть</span>
    </footer>
  </div>
</dialog>

<style>
  .search-dialog {
    width: min(700px, calc(100vw - 28px));
    max-height: min(760px, calc(100vh - 48px));
    padding: 0;
    border: 1px solid var(--sn-ink);
    border-radius: var(--sn-radius);
    background: var(--sn-paper);
    color: var(--sn-ink);
    overflow: hidden;
  }

  .search-dialog[open] {
    animation: search-in 0.3s var(--sn-ease);
  }

  .search-dialog::backdrop {
    background: rgba(23, 23, 23, 0.44);
    backdrop-filter: blur(3px);
  }

  .panel {
    display: flex;
    flex-direction: column;
    max-height: min(760px, calc(100vh - 48px));
    background: var(--sn-paper);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    border-bottom: 1px solid var(--sn-grid-strong);
    background: var(--sn-white);
  }

  .search-icon {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    flex: none;
    color: var(--sn-orange-ink);
  }

  .query {
    flex: 1;
    min-width: 0;
    height: 46px;
    padding: 0;
    border: 0;
    background: transparent;
    font-family: var(--sn-body);
    font-size: 18px;
    color: var(--sn-ink);
    outline: none;
  }

  .query::placeholder {
    color: var(--sn-dim);
  }

  .x {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    flex: none;
    border: 1px solid var(--sn-grid);
    background: transparent;
    color: var(--sn-muted);
    cursor: pointer;
    transition: all 0.2s;
  }

  .x:hover {
    border-color: var(--sn-ink);
    color: var(--sn-ink);
  }

  .body {
    overflow-y: auto;
    padding: 14px;
  }

  .intro {
    padding: 8px 6px 6px;
  }

  .intro > .sn-mono,
  .empty > .sn-mono,
  .count {
    color: var(--sn-orange-ink);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .intro p,
  .empty p {
    max-width: 52ch;
    margin: 6px 0 14px;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  .quick {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .quick-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 11px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
    font-size: var(--sn-small);
    color: var(--sn-ink-2);
    cursor: pointer;
    transition: all 0.2s;
  }

  .quick-link:hover {
    border-color: var(--sn-ink);
    color: var(--sn-orange-ink);
  }

  .quick-link span {
    color: var(--sn-dim);
  }

  .count {
    padding: 2px 6px 8px;
  }

  .results {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .result {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 11px 12px;
    border: 1px solid transparent;
    border-left: 2px solid transparent;
    background: transparent;
    text-align: left;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }

  .result:hover,
  .result.active {
    border-color: var(--sn-grid);
    border-left-color: var(--sn-orange);
    background: var(--sn-white);
  }

  .badge {
    flex: none;
    width: 74px;
    color: var(--sn-dim);
    font-family: var(--sn-mono);
    font-size: 9px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .kind-theory {
    color: var(--sn-orange-ink);
  }

  .kind-note {
    color: var(--sn-ink);
  }

  .kind-task {
    color: var(--sn-muted);
  }

  .copy {
    display: flex;
    flex: 1;
    min-width: 0;
    flex-direction: column;
    gap: 2px;
  }

  .copy strong {
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.35;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .copy small {
    overflow: hidden;
    font-size: 11px;
    line-height: 1.4;
    color: var(--sn-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .arrow {
    flex: none;
    color: var(--sn-dim);
    transition: transform 0.2s, color 0.2s;
  }

  .result:hover .arrow,
  .result.active .arrow {
    color: var(--sn-orange-ink);
    transform: translateX(2px);
  }

  .empty {
    padding: 30px 8px 36px;
  }

  .empty h3 {
    margin: 8px 0 6px;
    font-size: clamp(22px, 3vw, 30px);
  }

  .foot {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 18px;
    padding: 10px 18px;
    border-top: 1px solid var(--sn-grid);
    background: var(--sn-paper-2);
    color: var(--sn-dim);
  }

  .foot .sn-mono {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    letter-spacing: 0.06em;
  }

  kbd {
    padding: 1px 4px;
    border: 1px solid var(--sn-grid-strong);
    background: var(--sn-white);
    font-family: var(--sn-mono);
    font-size: 9px;
    color: var(--sn-ink-2);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @keyframes search-in {
    from {
      opacity: 0;
      transform: translateY(-6px) scale(0.99);
    }
  }

  @media (max-width: 640px) {
    .search-dialog {
      width: calc(100vw - 16px);
      max-height: calc(100vh - 24px);
    }

    .panel {
      max-height: calc(100vh - 24px);
    }

    .badge {
      width: 58px;
      font-size: 8px;
    }

    .copy strong {
      white-space: normal;
    }

    .copy small {
      white-space: normal;
    }

    .foot {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .search-dialog[open] {
      animation: none;
    }
  }
</style>
