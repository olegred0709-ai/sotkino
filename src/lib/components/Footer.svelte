<script lang="ts">
  import Logo from './Logo.svelte';
  import Icon from './Icon.svelte';
  import { href } from '../router.svelte';

  const year = new Date().getFullYear();
  let email = $state('');
  let sent = $state(false);

  function subscribe(e: SubmitEvent): void {
    e.preventDefault();
    if (!email.includes('@')) return;
    sent = true;
    email = '';
  }
</script>

<footer>
  <div class="container">
    <div class="top">
      <div class="brand">
        <Logo />
        <p class="muted small">
          Бесплатная подготовка к ЕГЭ по математике, физике и информатике.
          Объясняем по-человечески, тренируем без паники.
        </p>
        <div class="socials">
          <a href="#/" aria-label="Telegram" class="social">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M21.9 4.3 18.7 19c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-.9.5l.3-4.9 8.9-8c.4-.4-.1-.6-.6-.2L6.7 13.2 2 11.7c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3Z" />
            </svg>
          </a>
          <a href="#/" aria-label="ВКонтакте" class="social">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.8 18.5c-6 0-9.4-4.1-9.6-11h3c.1 5.1 2.4 7.2 4.2 7.7V7.5h2.8v4.4c1.8-.2 3.7-2.2 4.3-4.4h2.8c-.5 2.7-2.5 4.7-4 5.5 1.5.7 3.8 2.5 4.7 5.5h-3.1c-.7-2.1-2.4-3.7-4.7-4v4h-.4Z" />
            </svg>
          </a>
          <a href="#/" aria-label="YouTube" class="social">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.8 12 4.8 12 4.8s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2C1 8.9 1 12 1 12s0 3.1.5 4.8a2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8ZM9.8 15.3V8.7l5.7 3.3-5.7 3.3Z" />
            </svg>
          </a>
        </div>
      </div>

      <div class="cols">
        <div class="col">
          <p class="col-title">Предметы</p>
          <a href={href('/math')}>Математика</a>
          <a href={href('/physics')}>Физика</a>
          <a href={href('/cs')}>Информатика</a>
          <a href={href('/trainer')}>Тренажёр</a>
        </div>
        <div class="col">
          <p class="col-title">Учёба</p>
          <a href={href('/dashboard')}>Мой прогресс</a>
          <a href={href('/theory/math')}>Теория</a>
          <a href={href('/trainer')}>Пробники</a>
          <a href={href('/dashboard')}>Достижения</a>
        </div>
        <div class="col">
          <p class="col-title">Соткино</p>
          <a href="#/">О проекте</a>
          <a href="#/">Как это работает</a>
          <a href="#/">Отзывы</a>
          <a href="#/">Помочь проекту</a>
        </div>
      </div>

      <div class="letter">
        <p class="col-title">Письмо на неделю</p>
        <p class="small muted">Одна задача, один лайфхак и план подготовки. Без спама.</p>
        {#if sent}
          <div class="sent">
            <Icon name="check" size={18} />
            Готово! Проверь почту.
          </div>
        {:else}
          <form onsubmit={subscribe}>
            <label class="sr-only" for="footer-email">Email</label>
            <input id="footer-email" class="input" type="email" placeholder="you@mail.ru" bind:value={email} required />
            <button class="btn btn-sm" type="submit" aria-label="Подписаться">
              <Icon name="send" size={16} />
            </button>
          </form>
        {/if}
      </div>
    </div>

    <div class="bottom">
      <p class="tiny dim">© {year} Соткино. Проект сделан учителями и студентами. Не является официальным сайтом ЕГЭ.</p>
      <div class="legal">
        <a href="#/" class="tiny dim">Политика конфиденциальности</a>
        <a href="#/" class="tiny dim">Пользовательское соглашение</a>
        <span class="tiny dim made">сделано с <Icon name="heart" size={12} /> к математике</span>
      </div>
    </div>
  </div>
</footer>

<style>
  footer {
    position: relative;
    margin-top: 40px;
    border-top: 1px solid var(--line);
    background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.018));
    padding: 64px 0 30px;
  }

  .top {
    display: grid;
    grid-template-columns: 1.15fr 1.5fr 1fr;
    gap: 48px;
    padding-bottom: 46px;
    border-bottom: 1px solid var(--line);
  }

  .brand {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 320px;
  }

  .socials {
    display: flex;
    gap: 8px;
    margin-top: 4px;
  }

  .social {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 11px;
    border: 1px solid var(--line);
    background: rgba(255, 255, 255, 0.03);
    color: var(--muted);
    transition: color 0.2s, background 0.2s, transform 0.3s var(--ease-spring);
  }

  .social:hover {
    color: var(--lime);
    background: rgba(200, 245, 60, 0.08);
    transform: translateY(-2px);
  }

  .cols {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 28px;
  }

  .col {
    display: flex;
    flex-direction: column;
    gap: 11px;
  }

  .col-title {
    margin-bottom: 5px;
    font-family: var(--display);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.01em;
    line-height: 1.3;
    color: var(--text);
  }

  .col a {
    font-size: 13.5px;
    color: var(--muted);
    transition: color 0.2s;
  }

  .col a:hover {
    color: var(--lime);
  }

  .letter {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .letter .col-title {
    font-size: 13px;
  }

  .letter form {
    display: flex;
    gap: 8px;
    margin-top: 4px;
  }

  .letter .input {
    min-height: 42px;
    font-size: 14px;
    border-radius: 12px;
  }

  .letter .btn {
    width: 44px;
    min-height: 42px;
    padding: 0;
    border-radius: 12px;
  }

  .sent {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
    padding: 11px 14px;
    border-radius: 12px;
    background: rgba(200, 245, 60, 0.1);
    color: var(--lime);
    font-size: 13px;
  }

  .bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding-top: 24px;
  }

  .legal {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .legal a:hover {
    color: var(--text);
  }

  .made {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }

  .made :global(svg) {
    color: var(--pink);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }

  @media (max-width: 1000px) {
    .top {
      grid-template-columns: 1fr 1fr;
      gap: 36px;
    }
    .letter {
      grid-column: 1 / -1;
      max-width: 420px;
    }
  }

  @media (max-width: 640px) {
    footer { padding-top: 48px; }
    .top { grid-template-columns: 1fr; gap: 32px; }
    .cols { gap: 20px; }
    .bottom { flex-direction: column; align-items: flex-start; gap: 14px; }
    .legal { flex-wrap: wrap; gap: 12px; }
  }
</style>
