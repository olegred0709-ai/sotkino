<script lang="ts">
  import { onMount } from 'svelte';
  import Logo from './Logo.svelte';
  import Icon from './Icon.svelte';
  import { nav, href } from '../router.svelte';

  let open = $state(false);
  let scrolled = $state(false);

  const links = [
    { path: '/math', label: 'Математика', color: '#c8f53c' },
    { path: '/physics', label: 'Физика', color: '#4fd8ff' },
    { path: '/cs', label: 'Информатика', color: '#ff5c7a' },
    { path: '/trainer', label: 'Тренажёр', color: '#8b6bff' },
  ];

  const active = (path: string): boolean => {
    const r = nav.route;
    if (r.name === 'subject' || r.name === 'theoryArticle') {
      return path === `/${r.id}`;
    }
    return path === '/trainer' && r.name === 'trainer';
  };

  onMount(() => {
    const onScroll = () => (scrolled = window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  $effect(() => {
    void nav.route;
    open = false;
  });

  $effect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  });
</script>

<header class:scrolled>
  <div class="inner container-wide">
    <Logo />

    <nav class="desktop" aria-label="Основная навигация">
      {#each links as link (link.path)}
        <a href={href(link.path)} class:active={active(link.path)}>
          <span class="nav-dot" style:background={link.color}></span>
          {link.label}
        </a>
      {/each}
    </nav>

    <div class="actions">
      <a class="progress-link" href={href('/dashboard')} class:active={nav.route.name === 'dashboard'}>
        <Icon name="chart" size={17} />
        <span>Прогресс</span>
      </a>
      <a class="btn btn-sm cta" href={href('/trainer')}>
        Начать бесплатно
        <Icon name="arrow" size={15} />
      </a>
      <button class="burger" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={open} onclick={() => (open = !open)}>
        <Icon name={open ? 'close' : 'menu'} size={22} />
      </button>
    </div>
  </div>

  {#if open}
    <div class="mobile pop">
      <div class="mobile-links">
        {#each links as link, i (link.path)}
          <a href={href(link.path)} class:active={active(link.path)} style:--i={i}>
            <span class="nav-dot" style:background={link.color}></span>
            {link.label}
            <Icon name="chevron-right" size={18} />
          </a>
        {/each}
        <a href={href('/dashboard')} class:active={nav.route.name === 'dashboard'} style:--i="4">
          <span class="nav-dot" style:background="#ffd24a"></span>
          Мой прогресс
          <Icon name="chevron-right" size={18} />
        </a>
      </div>
      <a class="btn btn-block btn-lg" href={href('/trainer')} onclick={() => (open = false)}>
        Начать бесплатно
        <Icon name="arrow" size={17} />
      </a>
      <p class="tiny dim" style="text-align:center;margin-top:14px">Без карты · без рекламы · навсегда</p>
    </div>
  {/if}
</header>

<style>
  header {
    position: sticky;
    top: 0;
    z-index: 40;
    height: var(--header-h);
    display: flex;
    align-items: center;
    border-bottom: 1px solid transparent;
    transition: background 0.3s, border-color 0.3s, backdrop-filter 0.3s;
  }

  header.scrolled {
    background: rgba(8, 8, 13, 0.82);
    border-color: var(--line);
    backdrop-filter: blur(18px);
  }

  .inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .desktop {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }

  .desktop a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 13px;
    border-radius: 999px;
    color: var(--muted);
    font-size: 13.5px;
    font-weight: 500;
    transition: color 0.2s, background 0.2s;
  }

  .desktop a:hover {
    color: var(--text);
    background: rgba(255, 255, 255, 0.05);
  }

  .desktop a.active {
    color: var(--text);
    background: rgba(255, 255, 255, 0.07);
  }

  .nav-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    opacity: 0.55;
    flex: none;
  }

  .active .nav-dot {
    opacity: 1;
    box-shadow: 0 0 8px currentColor;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .progress-link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 12px;
    border-radius: 999px;
    color: var(--muted);
    font-size: 13px;
    font-weight: 500;
    transition: color 0.2s, background 0.2s;
  }

  .progress-link:hover,
  .progress-link.active {
    color: var(--text);
    background: rgba(255, 255, 255, 0.05);
  }

  .cta {
    letter-spacing: 0;
  }

  .burger {
    display: none;
    width: 42px;
    height: 42px;
    place-items: center;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    color: var(--text);
  }

  .mobile {
    position: fixed;
    inset: var(--header-h) 0 0;
    z-index: 39;
    display: flex;
    flex-direction: column;
    padding: 18px 20px 28px;
    background: rgba(8, 8, 13, 0.97);
    backdrop-filter: blur(20px);
    overflow-y: auto;
  }

  .mobile-links {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 24px;
  }

  .mobile-links a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 8px;
    border-bottom: 1px solid var(--line);
    font-family: var(--display);
    font-size: 20px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--soft);
  }

  .mobile-links a > :global(svg) {
    margin-left: auto;
    color: var(--dim);
  }

  .mobile-links a.active {
    color: var(--lime);
  }

  @media (max-width: 980px) {
    .desktop { display: none; }
    .burger { display: grid; }
    .progress-link { display: none; }
  }

  @media (max-width: 520px) {
    .cta { display: none; }
  }
</style>
