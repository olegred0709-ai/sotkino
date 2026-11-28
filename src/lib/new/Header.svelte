<script lang="ts">
  import { onMount } from 'svelte';
  import { href, isActive, showHomeSection } from '../router.svelte';
  import { HOME_SUBJECTS } from './subjects';
  import Logo from './Logo.svelte';

  let { onvariant, onsearch }: { onvariant: () => void; onsearch: () => void } = $props();

  let mobile = $state(false);

  const closeMenus = (): void => {
    document.querySelectorAll<HTMLDetailsElement>('.sn-drop[open]').forEach((d) => d.removeAttribute('open'));
  };

  const closeAll = (): void => {
    closeMenus();
    mobile = false;
  };

  const scrollTo = (id: string): void => {
    closeAll();
    void showHomeSection(id);
  };

  const variant = (): void => {
    closeAll();
    onvariant();
  };

  const search = (): void => {
    closeAll();
    onsearch();
  };

  onMount(() => {
    const onDoc = (e: MouseEvent): void => {
      if (!(e.target as HTMLElement)?.closest('.sn-drop')) closeMenus();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') closeAll();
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

  $effect(() => {
    document.body.style.overflow = mobile ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  });
</script>

<header class="sn-header">
  <div class="sn-container bar">
    <div class="logo">
      <Logo onclick={closeAll} />
    </div>

    <nav class="desktop" aria-label="Основная навигация">
      <details class="sn-drop">
        <summary>Предметы <span class="chev">⌄</span></summary>
        <div class="menu subjects">
          {#each HOME_SUBJECTS as subject (subject.id)}
            {#if subject.href}
              <a href={subject.href} onclick={closeAll}>{subject.title}</a>
            {:else}
              <span class="soon">{subject.title}<small>Скоро</small></span>
            {/if}
          {/each}
        </div>
      </details>

      <a class="nav-link" class:active={isActive('/trainer')} href={href('/trainer')} onclick={closeAll}>Задания</a>
      <a class="nav-link" class:active={isActive('/theory')} href={href('/theory')} onclick={closeAll}>Теория</a>
      <a class="nav-link" class:active={isActive('/notes')} href={href('/notes')} onclick={closeAll}>Конспекты</a>
      <button class="nav-btn" onclick={variant}>Варианты</button>

      <details class="sn-drop">
        <summary>Ещё <span class="chev">⌄</span></summary>
        <div class="menu small">
          <button onclick={() => scrollTo('method')}>О платформе</button>
          <button onclick={() => scrollTo('support')}>Поддержка</button>
          <a href={href('/legal')} onclick={closeAll}>Правовая информация</a>
        </div>
      </details>
    </nav>

    <div class="right">
      <button class="search-btn" onclick={search} aria-label="Поиск по сайту" title="Поиск (Ctrl+K)">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.4" stroke="currentColor" stroke-width="1.6" />
          <path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>

      <a class="login" aria-label="Личный кабинет" href={href('/dashboard')} onclick={closeAll}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.5" />
          <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <span>Личный кабинет</span>
      </a>

      <button class="burger" aria-label={mobile ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={mobile} onclick={() => (mobile = !mobile)}>
        <span>{mobile ? 'Закрыть' : 'Меню'}</span>
        <span class="burger-icon" class:open={mobile}><i></i><i></i></span>
      </button>
    </div>
  </div>

</header>

{#if mobile}
  <div class="mobile">
    <nav class="mobile-nav" aria-label="Мобильная навигация">
      <button class="mob-link" onclick={search}><span>Поиск</span></button>
      <button class="mob-link" onclick={() => scrollTo('subjects')}><span>Предметы</span></button>
      <a class="mob-link" href={href('/trainer')} onclick={closeAll}><span>Задания</span></a>
      <button class="mob-link" onclick={variant}><span>Номер варианта</span></button>
      <a class="mob-link" href={href('/theory')} onclick={closeAll}><span>Теория</span></a>
      <a class="mob-link" href={href('/notes')} onclick={closeAll}><span>Конспекты</span></a>
      <a class="mob-link" href={href('/dashboard')} onclick={closeAll}><span>Личный кабинет</span></a>
      <button class="mob-link" onclick={() => scrollTo('method')}><span>О платформе</span></button>
      <button class="mob-link" onclick={() => scrollTo('support')}><span>Поддержка</span></button>
    </nav>
  </div>
{/if}

<style>
  .sn-header {
    position: sticky;
    top: 0;
    z-index: 60;
    height: var(--sn-header);
    background: var(--sn-paper);
    border-bottom: 1px solid var(--sn-grid);
  }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 28px;
    height: 100%;
  }

  .logo {
    flex: none;
  }

  .desktop {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }

  .desktop > a,
  .nav-btn,
  summary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    border: 0;
    background: none;
    font-family: var(--sn-body);
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--sn-ink-2);
    cursor: pointer;
    list-style: none;
    transition: color 0.2s;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  .desktop > a:hover,
  .nav-btn:hover,
  summary:hover,
  .sn-drop[open] summary {
    color: var(--sn-orange-ink);
  }

  .desktop > a.active {
    color: var(--sn-ink);
    box-shadow: inset 0 -2px 0 var(--sn-orange);
  }

  .chev {
    font-size: 13px;
    transform: translateY(-1px);
    transition: transform 0.2s;
  }

  .sn-drop[open] .chev {
    transform: translateY(-1px) rotate(180deg);
  }

  .sn-drop {
    position: relative;
  }

  .menu {
    position: absolute;
    top: calc(100% + 10px);
    left: 0;
    min-width: 280px;
    padding: 10px;
    border: 1px solid var(--sn-ink);
    background: var(--sn-paper);
    z-index: 70;
    animation: menu-in 0.25s var(--sn-ease);
  }

  .menu.small {
    min-width: 210px;
    padding: 8px;
  }

  .menu.subjects {
    min-width: 230px;
  }

  .menu a,
  .menu .soon,
  .menu > button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 9px 10px;
    border: 0;
    background: none;
    text-align: left;
    color: var(--sn-ink);
    cursor: pointer;
    transition: background 0.2s;
  }

  .menu a:hover,
  .menu > button:hover {
    background: rgba(23, 23, 23, 0.05);
  }

  .menu > button,
  .menu.small a {
    font-size: 13px;
    font-weight: 500;
  }

  .menu .soon {
    justify-content: space-between;
    color: var(--sn-dim);
    cursor: default;
  }

  .soon small {
    font-size: var(--sn-small);
  }

  .right {
    display: flex;
    align-items: center;
    gap: 14px;
    flex: none;
  }

  .search-btn {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    flex: none;
    border: 1px solid transparent;
    background: none;
    color: var(--sn-muted);
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
  }

  .search-btn:hover {
    border-color: var(--sn-grid);
    color: var(--sn-orange-ink);
  }

  .login {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    transition: color 0.2s;
  }

  .login:hover {
    color: var(--sn-orange-ink);
  }

  .login :global(svg) {
    color: var(--sn-muted);
  }

  .login:hover :global(svg) {
    color: var(--sn-orange-ink);
  }

  .burger {
    display: none;
    align-items: center;
    gap: 10px;
    padding: 10px 0 10px 8px;
    border: 0;
    background: none;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .burger-icon {
    position: relative;
    display: block;
    width: 22px;
    height: 14px;
  }

  .burger-icon i {
    position: absolute;
    left: 0;
    width: 100%;
    height: 1.5px;
    background: var(--sn-ink);
    transition: transform 0.3s var(--sn-ease), top 0.3s var(--sn-ease);
  }

  .burger-icon i:first-child {
    top: 3px;
  }

  .burger-icon i:last-child {
    top: 10px;
  }

  .burger-icon.open i:first-child {
    top: 7px;
    transform: rotate(45deg);
  }

  .burger-icon.open i:last-child {
    top: 7px;
    transform: rotate(-45deg);
  }

  .mobile {
    position: fixed;
    inset: var(--sn-header) 0 0;
    z-index: 59;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 24px 20px 32px;
    background: var(--sn-paper);
    animation: mobile-in 0.35s var(--sn-ease);
    overflow-y: auto;
  }

  .mobile-nav {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--sn-grid);
  }

  .mob-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    padding: 20px 2px;
    border: 0;
    border-bottom: 1px solid var(--sn-grid);
    background: none;
    text-align: left;
    font-family: var(--sn-display);
    font-size: clamp(20px, 5vw, 26px);
    font-weight: 650;
    letter-spacing: -0.025em;
    line-height: 1;
  }

  @keyframes menu-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }

  @keyframes mobile-in {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
  }

  @media (max-width: 960px) {
    .desktop {
      display: none;
    }

    .burger {
      display: inline-flex;
    }
  }

  @media (max-width: 620px) {
    .login span {
      display: none;
    }

    .login {
      padding: 8px;
    }

    .right {
      gap: 8px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu,
    .mobile {
      animation: none;
    }
  }
</style>
