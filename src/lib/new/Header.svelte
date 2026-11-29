<script lang="ts">
  import PanelMascot from "./PanelMascot.svelte";
  import { onMount } from 'svelte';
  import { href, showHomeSection } from '../router.svelte';
  import Logo from './Logo.svelte';

  let { onvariant, onsearch }: { onvariant: () => void; onsearch: () => void } = $props();

  let open = $state(false);

  const close = (): void => {
    open = false;
    document.querySelectorAll<HTMLDetailsElement>('.sn-drop[open]').forEach((d) => d.removeAttribute('open'));
  };

  const variant = (): void => {
    close();
    onvariant();
  };

  const search = (): void => {
    close();
    onsearch();
  };

  onMount(() => {
    const onDoc = (e: MouseEvent): void => {
      if (!(e.target as HTMLElement)?.closest('.sn-drop')) {
        open = false;
        document.querySelectorAll<HTMLDetailsElement>('.sn-drop[open]').forEach((d) => d.removeAttribute('open'));
      }
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        open = false;
        document.querySelectorAll<HTMLDetailsElement>('.sn-drop[open]').forEach((d) => d.removeAttribute('open'));
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (document.querySelector('dialog[open]')) return;
        e.preventDefault();
        search();
      }
    };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

<header class="sn-header">
  <div class="sn-container bar">
    <Logo onclick={close} />

    <nav aria-label="Учёба">
      <button onclick={() => showHomeSection('subjects')}>Предметы</button>
      <a href={href('/theory')}>Вебинары</a>
    </nav>
    <div class="right">
      <a class="icon-btn account" href={href('/dashboard')} aria-label="Личный кабинет" title="Личный кабинет">Кабинет
      </a>

      <details class="menu sn-drop" open={open} ontoggle={(e) => (open = e.currentTarget.open)}>
        <summary class="icon-btn" aria-label="Меню сайта" title="Меню">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="5" r="1.7" fill="currentColor" />
            <circle cx="12" cy="12" r="1.7" fill="currentColor" />
            <circle cx="12" cy="19" r="1.7" fill="currentColor" />
          </svg>
        </summary>

        <div class="panel">
          <a class="row lead-row" href={href('/bank')} onclick={close}>
            <span>Банк задач</span>
            <small>все задачи по номерам ЕГЭ</small>
          </a>

          <div class="group">
            <span class="group-label">Предметы</span>
            <a href={href('/math')} onclick={close}>Математика</a>
            <a href={href('/physics')} onclick={close}>Физика</a>
            <a href={href('/cs')} onclick={close}>Информатика</a>
          </div>

          <div class="group">
            <span class="group-label">Учёба</span>
            <a href={href('/theory')} onclick={close}>Вебинары</a>
            <a href={href('/theory')} onclick={close}>Теория</a>
            <a href={href('/notes')} onclick={close}>Конспекты</a>
            <a href={href('/trainer')} onclick={close}>Тренажёр</a>
            <a href={href('/board')} onclick={close}>Доска</a>
          </div>

          <div class="group">
            <button type="button" onclick={variant}>Пробный экзамен</button>
            <button type="button" onclick={variant}>Войти по номеру варианта</button>
            <button type="button" onclick={search}>Поиск по сайту <kbd>Ctrl K</kbd></button>
            <a href={href('/dashboard')} onclick={close}>Личный кабинет</a>
          </div>
        </div>
      </details>
    </div>
  </div>
  <PanelMascot />
</header>

<style>
  .sn-header {
    position:relative;
    z-index:5;
    box-shadow:inset 0 -1px 0 rgb(0 0 0 / 58%);
  }
  nav {display:flex; align-items:center; gap:clamp(20px,4vw,64px)}
  nav button,nav a {background:none; border:0; font-weight:550; padding:8px 0; cursor:pointer}
  nav :is(button,a):hover {text-decoration:underline; text-underline-offset:4px}
  .right .account {width:auto; height:36px; border:1px solid currentColor; padding-inline:14px}
  @media (max-width:680px){nav{display:none}}

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    height: var(--sn-header);
  }

  .right {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .icon-btn {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border: 0;
    background: none;
    color: var(--sn-ink);
    cursor: pointer;
    list-style: none;
    transition: background 0.18s, color 0.18s;
  }

  .icon-btn:hover {
    background: var(--sn-paper-2);
  }

  .icon-btn::-webkit-details-marker {
    display: none;
  }

  .account {
    color: var(--sn-ink);
  }

  .menu {
    position: relative;
  }

  .menu[open] > summary {
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  .panel {
    position: absolute;
    right: 0;
    top: calc(100% + 8px);
    z-index: 60;
    width: 268px;
    padding: 8px;
    border: 1px solid var(--sn-grid-strong);
    background: var(--sn-white);
    box-shadow: 0 18px 40px rgba(23, 23, 23, 0.12);
  }

  .lead-row {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px;
    margin-bottom: 4px;
    border-bottom: 1px solid var(--sn-grid);
    color: var(--sn-ink);
  }

  .lead-row span {
    font-family: var(--sn-display);
    font-size: 19px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  .lead-row small {
    font-size: 12px;
    color: var(--sn-muted);
  }

  .lead-row:hover span {
    color: var(--sn-orange-ink);
  }

  .group {
    display: flex;
    flex-direction: column;
    padding: 8px 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .group:last-child {
    border-bottom: 0;
  }

  .group-label {
    padding: 2px 12px 6px;
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .group a,
  .group button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border: 0;
    background: none;
    font-size: 14px;
    color: var(--sn-ink);
    text-align: left;
    cursor: pointer;
  }

  .group a:hover,
  .group button:hover {
    background: var(--sn-paper-2);
    color: var(--sn-orange-ink);
  }

  kbd {
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
  }

  @media (max-width: 760px) {
    .panel {
      width: min(288px, calc(100vw - 32px));
    }
  }
</style>
