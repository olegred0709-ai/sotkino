<script lang="ts">
  import { href } from '../lib/router.svelte';
  import { HOME_SUBJECTS } from '../lib/new/subjects';
  import { onMount } from 'svelte';
  import CardScene from '../lib/new/CardScene.svelte';

  let { onvariant }: { onvariant: () => void } = $props();
  let variant = $state(0);
  onMount(() => {
    const advance = () => {
      const key = 'sotkino:home-scene';
      try {
        const saved = localStorage.getItem(key);
        variant = saved !== null && /^[012]$/.test(saved) ? (Number(saved) + 1) % 3 : 0;
        localStorage.setItem(key, String(variant));
      } catch {
        variant = Math.floor(Math.random() * 3);
      }
    };
    advance();
    const restore = (event: PageTransitionEvent) => { if (event.persisted) advance(); };
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  });

</script>

<svelte:head>
  <title>Соткино — Понимай. Решай. Поступай.</title>
  <meta name="description" content="Соткино — бесплатная подготовка к ЕГЭ. Теория, банк задач, пробники и бесконечная доска." />
</svelte:head>

<section class="hero" aria-labelledby="hero-title">
  <img class="photo" src="./study-session.webp" alt="" fetchpriority="high" />
  <div class="sn-container cover"><h1 id="hero-title">ЕГЭ в своём<br />темпе</h1>
    <a class="choose" href={href('/trainer')}>Начать тренировку</a>
  </div>
</section>
<section class="sn-container spread" id="subjects" aria-labelledby="subjects-title">
  <div class="subjects-heading"><h2 id="subjects-title" tabindex="-1">Предметы</h2></div>
    <div class="subject-cards">
      {#each HOME_SUBJECTS.filter(subject => subject.href) as subject}
        <a class="subject-card" href={subject.href}>
          <div class="subject-copy">
            <strong>{subject.title}</strong>
            <span>{subject.description}</span>
          </div>
          <div class="vignette" aria-hidden="true"><CardScene id={subject.id} {variant} /></div>
        </a>
      {/each}
    </div>
    <p class="coming">Скоро · Химия и биология</p>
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
  .spread {padding-block:clamp(28px,3vw,54px)}
  .subjects-heading {display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:12px}
  .subject-cards {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px}
  .subject-card {
    display:grid;
    grid-template-rows:auto 1fr;
    gap:16px;
    padding:clamp(18px,2vw,30px);
    border:1px solid var(--sn-grid);
    background:var(--sn-white);
  }
  .subject-copy {display:grid; gap:2px}
  .vignette {width:100%; max-width:320px; margin:auto; aspect-ratio:360 / 220; pointer-events:none}
  .vignette :global(svg.scene) {width:100%; height:100%}
  .vignette :global(.grid) {display:none}
  .subject-card strong {font-size:clamp(24px,2.2vw,34px); letter-spacing:-.035em; font-weight:600}
  .subject-card span {color:var(--sn-muted); font-size:.9375rem}
  .subject-card:is(:hover,:focus-visible) {border-color:var(--sn-grid-strong); box-shadow:inset 4px 0 var(--sn-lime)}
  .coming {color:var(--sn-muted); margin-top:10px}
  @media(max-width:700px){.subject-cards{grid-template-columns:1fr}.vignette{max-width:240px}.photo{object-position:64% center}.hero::after{background:linear-gradient(0deg,#000c,transparent 85%)}.cover{justify-content:flex-end;padding-bottom:28px;min-height:400px}}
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
