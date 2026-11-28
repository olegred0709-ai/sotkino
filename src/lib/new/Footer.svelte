<script lang="ts">
  import { href } from '../router.svelte';
  import MascotToggle from './MascotToggle.svelte';
  import Logo from './Logo.svelte';

  let { onvariant }: { onvariant: () => void } = $props();
  const year = new Date().getFullYear();

  const scrollTo = (id: string): void => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
</script>

<footer class="sn-footer">
  <div class="sn-container">
    <div class="top">
      <div class="brand">
        <Logo size="lg" />
        <p>Платформа, которая помогает понимать, а не запоминать. Подготовка к ЕГЭ в спокойном ритме.</p>
      </div>

      <div class="cta">
        <span class="sn-mono">начать можно с одной задачи</span>
        <a class="cta-link" href={href('/trainer')}>
          Перейти к заданиям
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>
      </div>
    </div>

    <div class="cols">
      <div class="col">
        <p class="col-title sn-mono">Предметы</p>
        <a href={href('/math')}>Математика</a>
        <a href={href('/physics')}>Физика</a>
        <span class="soon">Химия <em>скоро</em></span>
        <span class="soon">Биология <em>скоро</em></span>
        <a href={href('/cs')}>Информатика</a>
      </div>

      <div class="col">
        <p class="col-title sn-mono">Платформа</p>
        <a href={href('/trainer')}>Задания</a>
        <button onclick={onvariant}>По номеру варианта</button>
        <a href={href('/theory/math')}>Теория</a>
        <a href={href('/dashboard')}>Личный кабинет</a>
      </div>

      <div class="col">
        <p class="col-title sn-mono">Помощь</p>
        <button onclick={() => scrollTo('method')}>О платформе</button>
        <button onclick={() => scrollTo('support')}>Поддержка</button>
        <a href="#/">Политика конфиденциальности</a>
        <a href="#/">Пользовательское соглашение</a>
      </div>

      <div class="col mascot">
        <p class="col-title sn-mono">Персонаж</p>
        <p class="small">Подсказки и поддержка появляются редко и никогда не мешают заданиям.</p>
        <MascotToggle />
      </div>
    </div>

    <div class="bottom">
      <span>© {year} Соткино</span>
      <span>Учиться понимая</span>
      <span class="sn-mono">ЕГЭ · 2027</span>
    </div>
  </div>
</footer>

<style>
  .sn-footer {
    position: relative;
    margin-top: auto;
    background: var(--sn-ink);
    color: var(--sn-paper);
    padding: 64px 0 28px;
  }

  .top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 32px;
    padding-bottom: 54px;
    border-bottom: 1px solid rgba(247, 246, 242, 0.16);
  }

  .brand {
    max-width: 470px;
  }

  .brand :global(.sn-logo) {
    margin-bottom: 16px;
  }

  .brand p {
    max-width: 390px;
    font-size: 14px;
    line-height: 1.6;
    color: rgba(247, 246, 242, 0.66);
  }

  .cta {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 16px;
    text-align: right;
  }

  .cta .sn-mono {
    color: rgba(247, 246, 242, 0.58);
  }

  .cta-link {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    font-size: clamp(20px, 2.4vw, 30px);
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1;
    transition: color 0.25s;
  }

  .cta-link:hover {
    color: var(--sn-orange);
  }

  .cta-link :global(svg) {
    transition: transform 0.35s var(--sn-ease);
  }

  .cta-link:hover :global(svg) {
    transform: translateX(5px);
  }

  .cols {
    display: grid;
    grid-template-columns: 1fr 1fr 1.2fr 1.5fr;
    gap: 32px;
    padding: 40px 0;
  }

  .col {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 11px;
  }

  .col-title {
    margin-bottom: 6px;
    color: rgba(247, 246, 242, 0.56);
    font-size: 10px;
  }

  .col a,
  .col button,
  .soon {
    padding: 0;
    border: 0;
    background: none;
    color: rgba(247, 246, 242, 0.7);
    font-family: var(--sn-body);
    font-size: 13px;
    line-height: 1.3;
    text-align: left;
    cursor: pointer;
    transition: color 0.2s;
  }

  .col a:hover,
  .col button:hover {
    color: var(--sn-orange);
  }

  .soon {
    cursor: default;
    color: rgba(247, 246, 242, 0.55);
  }

  .soon em {
    margin-left: 7px;
    font-family: var(--sn-mono);
    font-size: 9px;
    font-style: normal;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--sn-orange);
  }

  .mascot {
    gap: 10px;
  }

  .mascot .small {
    max-width: 260px;
    font-size: 12px;
    line-height: 1.5;
    color: rgba(247, 246, 242, 0.62);
  }

  .bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding-top: 22px;
    border-top: 1px solid rgba(247, 246, 242, 0.16);
    font-size: 10px;
    color: rgba(247, 246, 242, 0.62);
  }

  .bottom .sn-mono {
    font-size: 10px;
    color: rgba(247, 246, 242, 0.55);
  }

  @media (max-width: 900px) {
    .top {
      flex-direction: column;
    }

    .cta {
      align-items: flex-start;
      text-align: left;
    }

    .cols {
      grid-template-columns: 1fr 1fr;
      gap: 30px 24px;
    }
  }

  @media (max-width: 560px) {
    .sn-footer {
      padding-top: 48px;
    }

    .cols {
      grid-template-columns: 1fr 1fr;
    }

    .mascot {
      grid-column: 1 / -1;
    }

    .bottom {
      flex-wrap: wrap;
      gap: 8px 16px;
    }
  }
</style>
