<script lang="ts">
  import { onDestroy } from 'svelte';
  let { seated = false }: { seated?: boolean } = $props();
  let phase = $state(0);
  let greeting = $state(0);
  let frame = 0;
  const lines = [
    'Привет. Я тут между задачами.',
    'Застрял? Попробуй нарисовать условие.',
    'На пробнике можно ошибаться. Для этого он и нужен.',
    'Кажется, пора размять плечи. Я уже начал.',
  ];
  let nextLine = 0;
  let speech = $state('');
  let hideSpeech: number | undefined;
  const lift = $derived(Math.sin(Math.PI * phase) ** 2);
  const rise = $derived(17 * lift);

  // Equal-length upper arm and forearm meet at the outer elbow.
  function arm(side: number, height: number) {
    const shoulder = 32 + side * 4;
    const hand = 32 + side * 15;
    const dx = hand - shoulder, dy = -height;
    const distance = Math.hypot(dx, dy);
    const bend = Math.sqrt(Math.max(0, 16 ** 2 - (distance / 2) ** 2));
    const elbowX = (hand + shoulder) / 2 - side * dy * bend / distance;
    const elbowY = height / 2 + side * dx * bend / distance;
    return `M ${shoulder} ${height} L ${elbowX} ${elbowY} L ${hand} 0`;
  }

  function play() {
    if (seated) {
      speech = lines[nextLine];
      nextLine = (nextLine + 1) % lines.length;
      clearTimeout(hideSpeech);
      hideSpeech = window.setTimeout(() => { speech = ''; }, 5500);
    }
    if (frame) return;
    greeting = (greeting + 1) % 2;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    function tick(now: number) {
      const elapsed = (now - start) / (reduced ? 450 : 1450);
      phase = elapsed >= 1 ? 0 : reduced ? 0.5 : elapsed;
      frame = elapsed < 1 ? requestAnimationFrame(tick) : 0;
    }
    frame = requestAnimationFrame(tick);
  }
  onDestroy(() => {
    cancelAnimationFrame(frame);
    clearTimeout(hideSpeech);
  });
</script>

<button class:seated class="mascot" type="button" onclick={play}
  aria-label={seated ? 'Поприветствовать стикмена' : 'Попросить стикмена подтянуться'}>
  <svg viewBox="0 -10 64 92" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {#if seated}
      <g transform={'rotate(' + (greeting === 0 ? 5 * lift : 0) + ' 30 41)'}>
        <circle cx="30" cy="15" r="6.5"/>
        <path d="M30 24 Q27 31 30 40 M28 26 L20 34 L18 41"/>
        <path d="M32 26 L40 32" transform={'rotate(' + (-68 * lift) + ' 32 26)'}/>
        <g transform={'rotate(' + (-68 * lift) + ' 32 26)'}>
          <path d="M40 32 l7 -5" transform={'rotate(' + ((greeting ? -50 + 22 * Math.sin(phase * 6 * Math.PI) : -32) * lift) + ' 40 32)'}/>
        </g>
      </g>
      <path d="M30 42 L43 42 L44 55 l5 1 M28 43 L35 46 L33 58 l5 1"/>
    {:else}
      <path d={arm(-1,29-rise)}/><path d={arm(1,29-rise)}/>
      <g transform={'translate(0 ' + -rise + ')'}>
        <circle cx="32" cy="17" r="6.4"/>
        <path d="M32 27 Q30 36 32 45 M30 48 L27 60 l2 11 -4 1 M34 48 L38 59 l-2 10 4 1"/>
      </g>
    {/if}
  </svg>
</button>
{#if seated}
  <span class="speech" role="status">{speech}</span>
{/if}

<style>
  .mascot {position:absolute; z-index:2; right:clamp(10px,3vw,48px); top:calc(100% - 9.25px); width:56px; height:auto; padding:0; border:0; background:none; cursor:pointer; line-height:0}
  .mascot svg {width:100%; overflow:visible; color:#262722; filter:drop-shadow(0 0 1.2px white) drop-shadow(0 0 1px white)}
  .seated {top:-45px; left:clamp(20px,5vw,80px); right:auto}
  .seated svg {filter:drop-shadow(0 0 1px white) drop-shadow(0 0 1px white)}
  .speech {
    position:absolute;
    z-index:3;
    left:calc(clamp(20px,5vw,80px) + 53px);
    bottom:calc(100% + 3px);
    max-width:min(30ch,calc(100% - 100px));
    background:var(--sn-white);
    color:var(--sn-ink);
    font-size:0.9375rem;
    line-height:1.35;
    pointer-events:none;
  }
  .speech:not(:empty) {
    padding:9px 14px;
    border:1px solid var(--sn-ink);
    border-radius:12px 12px 12px 2px;
  }
</style>
