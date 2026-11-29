<script lang="ts">
  import { showHomeSection } from '../lib/router.svelte';
  import { href } from '../lib/router.svelte';
  import { HOME_SUBJECTS } from '../lib/new/subjects';
  import { ARTICLES } from '../lib/learning/theory';

  let { onvariant }: { onvariant: () => void } = $props();

  const featured = ARTICLES.find(article => article.slug === 'derivative') ?? ARTICLES[0];

</script>

<svelte:head>
  <title>Соткино — Понимай. Решай. Поступай.</title>
  <meta name="description" content="Соткино — бесплатная подготовка к ЕГЭ. Теория, банк задач, пробники и бесконечная доска." />
</svelte:head>

<section class="hero" aria-labelledby="hero-title">
  <img class="photo" src="./study-session.webp" alt="" fetchpriority="high" />
  <div class="sn-container cover"><h1 id="hero-title">ЕГЭ в своём<br />темпе</h1>
    <button class="choose" onclick={() => showHomeSection('subjects')}>Выбрать предмет</button>
  </div>
</section>
<section class="sn-container spread" id="subjects" aria-labelledby="subjects-title">
  <div><h2 id="subjects-title" tabindex="-1">Предметы</h2>
    {#each HOME_SUBJECTS.filter(subject => subject.href) as subject}
      <a class="subject-row" href={subject.href}>{subject.title}<span aria-hidden="true">→</span></a>
    {/each}
    <p class="coming">Скоро · Химия и биология</p>
  </div>
  <a class="feature" href={href('/theory/' + featured.subject + '/' + featured.slug)}>
    <b>Вебинар по математике</b><strong>{featured.title}</strong><u>К вебинару</u>
  </a>
</section>
<div class="sn-container practice">
  <a href={href('/bank')}>Банк задач</a>
  <button type="button" onclick={onvariant} aria-haspopup="dialog">
    Начать пробный экзамен
  </button>
</div>

<style>
  .hero {position:relative; isolation:isolate; background:#222; color:white}
  .photo {position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center 46%; z-index:-2}
  .hero::after {content:""; position:absolute; inset:0; background:linear-gradient(90deg,#0008,transparent 65%); z-index:-1}
  .cover {min-height:clamp(360px,39vw,650px); display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:30px}
  .cover h1 {font-size:clamp(3.2rem,6vw,6.4rem); line-height:.98; letter-spacing:-.06em; color:white}
  .cover .choose {background:var(--sn-lime); color:#111; padding:14px 26px; border:0; font-weight:700; cursor:pointer}
  .spread {display:grid; grid-template-columns:1fr 1fr; gap:6%; padding-block:clamp(28px,3vw,54px)}
  .spread h2 {margin-bottom:16px}
  .subject-row {display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--sn-grid-strong); font-size:clamp(20px,2vw,32px); padding:5px 0; letter-spacing:-.035em}
  .subject-row:hover {text-decoration:underline}
  .coming {color:var(--sn-muted); margin-top:10px}
  .feature {padding:clamp(24px,3vw,48px); background:var(--sn-lime); display:flex; flex-direction:column; align-items:flex-start; gap:16px}
  .feature strong {font-size:clamp(27px,3vw,46px); line-height:1.06; font-weight:550; letter-spacing:-.05em}
  .feature u {margin-top:auto; text-underline-offset:4px}
  @media(max-width:700px){.spread{grid-template-columns:1fr;gap:24px}.photo{object-position:64% center}.hero::after{background:linear-gradient(0deg,#000c,transparent 85%)}.cover{justify-content:flex-end;padding-bottom:28px;min-height:400px}}
  h2 {font-size:clamp(28px,3.2vw,44px)}
  .practice {
    display:flex;
    flex-wrap:wrap;
    gap:12px 28px;
    padding:16px 0 56px;
    border-top:1px solid var(--sn-grid);
  }
  .practice a,.practice button {
    background:none;
    border:0;
    padding:4px 0;
    text-decoration:underline;
    text-underline-offset:4px;
    cursor:pointer;
  }
</style>
