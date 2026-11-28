<script lang="ts">
  import { onMount } from 'svelte';
  import { href } from '../router.svelte';
  import Logo from './Logo.svelte';

  let { onvariant }: { onvariant: () => void } = $props();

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
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const variant = (): void => {
    closeAll();
    onvariant();
  };

  onMount(() => {
    const onDoc = (e: MouseEvent): void => {
      if (!(e.target as HTMLElement)?.closest('.sn-drop')) closeMenus();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') closeAll();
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
          <a href={href('/math')} onclick={closeAll}>
            <span class="mi-index">01</span>
            <span class="mi-main"><strong>Математика</strong><small>24 темы · 640 заданий</small></span>
          </a>
          <a href={href('/physics')} onclick={closeAll}>
            <span class="mi-index">02</span>
            <span class="mi-main"><strong>Физика</strong><small>21 тема · 480 заданий</small></span>
          </a>
          <span class="mi soon">
            <span class="mi-index">03</span>
            <span class="mi-main"><strong>Химия</strong><small>скоро</small></span>
          </span>
          <span class="mi soon">
            <span class="mi-index">04</span>
            <span class="mi-main"><strong>Биология</strong><small>скоро</small></span>
          </span>
          <a class="mi old" href={href('/cs')} onclick={closeAll}>
            <span class="mi-index">05</span>
            <span class="mi-main"><strong>Информатика</strong><small>текущий раздел</small></span>
          </a>
        </div>
      </details>

      <a href={href('/trainer')} onclick={closeAll}>Задания</a>
      <button class="nav-btn" onclick={variant}>Варианты</button>

      <details class="sn-drop">
        <summary>Ещё <span class="chev">⌄</span></summary>
        <div class="menu small">
          <a href={href('/theory/math')} onclick={closeAll}>Теория</a>
          <a href={href('/dashboard')} onclick={closeAll}>Мой прогресс</a>
          <a href={href('/trainer')} onclick={closeAll}>Тренажёр</a>
          <button onclick={() => scrollTo('method')}>О платформе</button>
          <button onclick={() => scrollTo('support')}>Поддержка</button>
        </div>
      </details>
    </nav>

    <div class="right">
      <a class="login" href={href('/dashboard')} onclick={closeAll}>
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
      <button class="mob-link" onclick={() => scrollTo('subjects')}><span>Предметы</span><em>04</em></button>
      <a class="mob-link" href={href('/trainer')} onclick={closeAll}><span>Задания</span></a>
      <button class="mob-link" onclick={variant}><span>Номер варианта</span></button>
      <a class="mob-link" href={href('/theory/math')} onclick={closeAll}><span>Теория</span></a>
      <a class="mob-link" href={href('/dashboard')} onclick={closeAll}><span>Личный кабинет</span></a>
      <button class="mob-link" onclick={() => scrollTo('method')}><span>О платформе</span></button>
    </nav>
    <div class="mobile-foot">
      <span class="sn-mono">2027 · подготовка к ЕГЭ</span>
      <span class="sn-mono">соткино</span>
    </div>
  </div>
{/if}

<style>
  .sn-header {
    position: sticky;
    top: 0;
    z-index: 60;
    height: var(--sn-header);
    background: rgba(247, 246, 242, 0.9);
    border-bottom: 1px solid var(--sn-grid);
    backdrop-filter: blur(16px);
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
    min-width: 340px;
  }

  .menu a,
  .menu .mi,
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

  .mi-index {
    width: 22px;
    flex: none;
    font-family: var(--sn-mono);
    font-size: 10px;
    color: var(--sn-dim);
  }

  .mi-main strong {
    display: block;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.25;
  }

  .mi-main small {
    display: block;
    margin-top: 2px;
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  .mi.soon {
    opacity: 0.42;
    cursor: default;
  }

  .mi.old {
    border-top: 1px solid var(--sn-grid);
    margin-top: 4px;
    padding-top: 12px;
  }

  .right {
    display: flex;
    align-items: center;
    gap: 14px;
    flex: none;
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
    padding: 0;
    border: 0;
    background: none;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
    text-transform: uppercase;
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
    font-size: clamp(24px, 8vw, 34px);
    font-weight: 800;
    letter-spacing: -0.045em;
    line-height: 1;
  }

  .mob-link em {
    font-family: var(--sn-mono);
    font-size: 10px;
    font-style: normal;
    font-weight: 500;
    letter-spacing: 0.12em;
    color: var(--sn-orange-ink);
  }

  .mobile-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 26px;
    color: var(--sn-dim);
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

  @media (max-width: 1040px) {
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
