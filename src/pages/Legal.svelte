<script lang="ts">
  import Crumbs from '../lib/new/Crumbs.svelte';
  import Button from '../lib/new/Button.svelte';
  import { href, showHomeSection } from '../lib/router.svelte';

  const year = new Date().getFullYear();

  const scrollTo = (id: string): void => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
</script>

<svelte:head>
  <title>Правовая информация — Соткино</title>
  <meta name="description" content="Политика конфиденциальности и пользовательское соглашение образовательной платформы Соткино." />
</svelte:head>

<div class="page">
  <section class="hero">
    <div class="sn-container">
      <Crumbs items={[{ label: 'Главная', href: href('/') }, { label: 'Правовая информация' }]} />

      <div class="hero-grid">
        <div>
          <span class="sn-label">Документы</span>
          <h1>Правовая информация</h1>
          <p class="lead">
            Коротко и без юридического тумана: какие данные мы не собираем, как работает прогресс и на что можно рассчитывать.
          </p>
        </div>
        <div class="meta">
          <span class="sn-mono">обновлено</span>
          <strong>28 ноября {year}</strong>
          <span class="sn-mono">аккаунтов и серверов нет</span>
        </div>
      </div>
    </div>
  </section>

  <section class="body">
    <div class="sn-container layout">
      <article>
        <section class="block" id="privacy">
          <div class="block-head">
            <span class="sn-mono">01</span>
            <h2>Политика конфиденциальности</h2>
          </div>

          <p>
            Соткино — учебный проект, который работает целиком в браузере. Мы не создаём аккаунты, не просим номер телефона,
            почту или платёжные данные и не отправляем твои ответы на сервер.
          </p>

          <h3>Что хранится</h3>
          <ul class="list">
            <li>Решённые задания, правильные и неправильные ответы, время решения.</li>
            <li>Номер варианта, если ты ввёл его сам.</li>
            <li>Дата последнего занятия — чтобы считать серию дней.</li>
          </ul>
          <p>
            Эти данные лежат в <b>localStorage</b> твоего браузера. Доступ к ним есть только у тебя на этом устройстве.
          </p>

          <h3>Чего мы не делаем</h3>
          <ul class="list">
            <li>Не ставим рекламные и аналитические трекеры.</li>
            <li>Не продаём и не передаём данные третьим лицам.</li>
            <li>Не используем cookies для слежки между сайтами.</li>
          </ul>

          <div class="note">
            <span class="sn-mono">важно</span>
            <p>
              Если очистить данные сайта в настройках браузера или нажать «Сбросить прогресс» в кабинете, статистика удалится
              без возможности восстановления.
            </p>
          </div>
        </section>

        <section class="block" id="terms">
          <div class="block-head">
            <span class="sn-mono">02</span>
            <h2>Пользовательское соглашение</h2>
          </div>

          <p>
            Соткино — бесплатная образовательная платформа для подготовки к ЕГЭ. Пользуясь сайтом, ты соглашаешься с правилами ниже.
          </p>

          <h3>Что мы даём</h3>
          <ul class="list">
            <li>Доступ к теории, заданиям, разборам и мини-вариантам без оплаты.</li>
            <li>Сохранение прогресса в твоём браузере.</li>
            <li>Возможность в любой момент удалить свои данные.</li>
          </ul>

          <h3>На что не стоит рассчитывать</h3>
          <ul class="list">
            <li>Сайт не гарантирует конкретный балл на экзамене: результат зависит от подготовки.</li>
            <li>Задания — учебные и не являются официальными КИМами.</li>
            <li>Проект может обновляться, а отдельные материалы — меняться или временно исчезать.</li>
          </ul>

          <h3>Материалы</h3>
          <p>
            Тексты, иллюстрации и стикмены созданы для Соткино. Нельзя выдавать их за свои или продавать. Цитировать
            небольшие фрагменты с ссылкой на сайт можно.
          </p>

          <div class="note">
            <span class="sn-mono">связь</span>
            <p>
              Вопросы по материалам и работе сайта — через раздел «Поддержка» на главной. Там собраны частые вопросы,
              а если ответа нет, начни с тренажёра: он покажет, где именно нужна помощь.
            </p>
          </div>
        </section>

        <section class="block" id="materials">
          <div class="block-head">
            <span class="sn-mono">03</span>
            <h2>Материалы и источники</h2>
          </div>

          <p>
            Теория и конспекты собраны по школьной программе и сверены с официальными документами ФИПИ, которые определяют содержание ЕГЭ. Это не копия учебника: мы переписываем определения и разборы своими словами и указываем источники в конце каждого материала.
          </p>

          <h3>Что используется</h3>
          <ul class="list">
            <li><a href="https://fipi.ru/ege/demoversii-specifikacii-kodifikatory" target="_blank" rel="noopener noreferrer">Демоверсии, спецификации и кодификаторы ЕГЭ</a> — официальный раздел ФИПИ.</li>
            <li><a href="https://fipi.ru/navigator-podgotovki/navigator-ege" target="_blank" rel="noopener noreferrer">Навигатор самостоятельной подготовки к ЕГЭ</a> — тематические материалы ФИПИ.</li>
            <li>Энциклопедические статьи и документация, ссылки на которые указаны в каждом разборе и конспекте.</li>
          </ul>

          <p>
            Формулы, единицы измерения и обозначения приведены к школьным обозначениям, принятым в ЕГЭ. Если вы нашли неточность или опечатку, напишите через раздел «Поддержка» — мы исправим материал.
          </p>

          <div class="note">
            <span class="sn-mono">важно</span>
            <p>
              Учебные материалы не являются официальными КИМами. Актуальные демоверсии, спецификации и кодификаторы всегда проверяйте на сайте ФИПИ.
            </p>
          </div>
        </section>

        <div class="footer-card">
          <div>
            <span class="sn-label">вернуться к учёбе</span>
            <p>Документы прочитаны — можно решать. Прогресс всё равно хранится только у тебя.</p>
          </div>
          <div class="footer-actions">
            <Button size="sm" arrow onclick={() => (location.hash = '#/trainer')}>В тренажёр</Button>
            <Button size="sm" variant="ghost" onclick={() => void showHomeSection('support')}>Поддержка</Button>
          </div>
        </div>
      </article>

      <aside class="side">
        <div class="toc">
          <h3>На этой странице</h3>
          <button onclick={() => scrollTo('privacy')}><span class="sn-mono">01</span>Конфиденциальность</button>
          <button onclick={() => scrollTo('terms')}><span class="sn-mono">02</span>Соглашение</button>
          <button onclick={() => scrollTo('materials')}><span class="sn-mono">03</span>Материалы и источники</button>
        </div>
        <div class="side-note">
          <span class="sn-mono">коротко</span>
          <p>Нет аккаунтов. Нет рекламы. Прогресс — в твоём браузере.</p>
        </div>
      </aside>
    </div>
  </section>
</div>

<style>
  .page {
    padding-bottom: 30px;
  }

  .hero {
    padding: 26px 0 0;
    border-bottom: 1px solid var(--sn-grid);
  }

  .hero-grid {
    display: grid;
    grid-template-columns: 1.2fr 0.8fr;
    gap: clamp(24px, 4vw, 56px);
    align-items: end;
    padding: clamp(28px, 4vw, 46px) 0 clamp(26px, 4vw, 40px);
  }

  h1 {
    margin: 10px 0 12px;
    font-size: clamp(36px, 5vw, 64px);
    line-height: 1.02;
    letter-spacing: -0.06em;
  }

  .lead {
    max-width: 56ch;
    font-size: var(--sn-text);
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .meta {
    justify-self: end;
    padding: 14px 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .meta span {
    display: block;
    color: var(--sn-dim);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .meta strong {
    display: block;
    margin: 3px 0 10px;
    font-size: var(--sn-text);
  }

  .body {
    padding: clamp(30px, 4vw, 48px) 0;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: clamp(28px, 4vw, 60px);
    align-items: start;
  }

  .block {
    padding-bottom: 30px;
    margin-bottom: 30px;
    border-bottom: 1px solid var(--sn-grid);
    scroll-margin-top: 100px;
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
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .block h2 {
    font-size: clamp(26px, 3vw, 38px);
  }

  p {
    margin-bottom: 12px;
    max-width: 68ch;
    font-size: 16px;
    line-height: 1.65;
    color: var(--sn-ink-2);
  }

  h3 {
    margin: 22px 0 8px;
    font-size: 18px;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 10px 0 16px;
    padding: 0;
    list-style: none;
  }

  .list li {
    display: flex;
    gap: 10px;
    max-width: 68ch;
    font-size: 15px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  .list li::before {
    content: '';
    width: 6px;
    height: 6px;
    flex: none;
    margin-top: 8px;
    background: var(--sn-orange);
  }

  .list a {
    color: var(--sn-ink);
    text-decoration: underline;
    text-decoration-color: var(--sn-grid-strong);
    text-underline-offset: 3px;
  }

  .list a:hover {
    color: var(--sn-orange-ink);
    text-decoration-color: currentColor;
  }

  .note {
    display: flex;
    gap: 14px;
    margin: 18px 0;
    padding: 14px 16px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
  }

  .note .sn-mono {
    flex: none;
    padding-top: 2px;
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .note p {
    margin: 0;
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .footer-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 18px 20px;
    border: 1px solid var(--sn-ink);
    background: var(--sn-white);
  }

  .footer-card p {
    margin-top: 5px;
    font-size: var(--sn-small);
    color: var(--sn-muted);
  }

  .footer-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    flex: none;
  }

  .side {
    position: sticky;
    top: calc(var(--sn-header) + 16px);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .toc {
    padding: 16px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-white);
  }

  .toc h3 {
    margin: 0 0 8px;
    font-size: var(--sn-text);
  }

  .toc button {
    display: flex;
    gap: 8px;
    width: 100%;
    padding: 7px 0;
    border: 0;
    border-top: 1px dashed var(--sn-grid);
    background: none;
    text-align: left;
    font-size: var(--sn-small);
    color: var(--sn-muted);
    cursor: pointer;
  }

  .toc button:hover {
    color: var(--sn-orange-ink);
  }

  .toc button .sn-mono {
    color: var(--sn-dim);
    font-size: var(--sn-small);
  }

  .side-note {
    padding: 14px 16px;
    border-left: 2px solid var(--sn-orange);
    background: var(--sn-paper-2);
  }

  .side-note .sn-mono {
    color: var(--sn-orange-ink);
    font-size: var(--sn-small);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .side-note p {
    margin: 4px 0 0;
    font-size: var(--sn-small);
    line-height: 1.5;
    color: var(--sn-muted);
  }

  @media (max-width: 900px) {
    .hero-grid,
    .layout {
      grid-template-columns: 1fr;
    }

    .meta {
      justify-self: start;
    }

    .side {
      position: static;
    }

    .footer-card {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
