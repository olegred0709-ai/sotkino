<script lang="ts">
  import { onMount } from 'svelte';
  import HeroScene from './HeroScene.svelte';
  import MathModels from './MathModels.svelte';
  import Stick from './Stick.svelte';
  import { subjectMotion } from './subject-motion.svelte';
  import type { HomeSubject } from './subjects';

  let { id, variant, label = '' }: { id: HomeSubject['id']; variant: number; label?: string } = $props();
  let stage: SVGSVGElement | undefined = $state();
  let visible = $state(false);
  let reduced = $state(true);
  let time = $state(0);
  onMount(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { reduced = preference.matches; };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  });
  $effect(() => {
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(stage);
    return () => { observer.disconnect(); visible = false; };
  });
  $effect(() => {
    if (!visible || reduced || subjectMotion.paused) return;
    let frame = 0;
    let previous = performance.now();
    function draw(now: number) {
      time += Math.min(now - previous, 50) / 1000;
      previous = now;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  });

  // Two segments of equal length, with the elbow below the writing hand.
  function arm(x: number, y: number) {
    const dx = x - 4, dy = y + 42;
    const d = Math.hypot(dx, dy);
    const bend = Math.sqrt(Math.max(0, 27 ** 2 - (d / 2) ** 2));
    return 'M4 -42 L' + (4 + dx / 2 - dy * bend / d) + ' ' + (-42 + dy / 2 + dx * bend / d) + ' L' + x + ' ' + y;
  }
  const keyPress = $derived(Math.max(0, Math.cos(time * Math.PI * 2)) ** 6);
  const pos = $derived((1 - Math.cos(time * 1.6)) / 2);
  const pendulum = $derived(21 * Math.cos(time * 2.35));
  const springEnd = $derived(226 + 19 * Math.cos(time * 2.6));
  const coils = $derived(Array.from({length:25}, (_,i) => (i ? 'L' : 'M') + (161 + (springEnd-161)*i/24) + ' ' + (130 + (i % 2 ? (i%4===1 ? -8 : 8) : 0))).join(' '));
  const distance = $derived(44*time - 4*Math.sin(time));
  function slope(x:number) {return 133 + 0.12*x + 9*Math.sin(x/68);}
  const track = $derived(Array.from({length:41},(_,i) => {
    const x=i*10-20;
    return (i?'L':'M') + x+' '+(147+slope(distance+x-150)-slope(distance));
  }).join(' '));
  const tilt = $derived(Math.atan(.12 + 9/68*Math.cos(distance/68))*180/Math.PI);
  const bits = $derived(Math.floor(time) % 8);
  const route = $derived((time % 4) / 4);
  const hop = $derived(Math.min(1,Math.max(0,(route < .5 ? route : route-.5)*2.7)));
  const packetX = $derived(route < .5 ? 165+59*hop : 224+62*hop);
  const packetY = $derived(route < .5 ? 107-29*hop : 78+29*hop);
</script>

{#if id === 'math' && variant === 0}
  <HeroScene />
{:else}
<svg bind:this={stage} class={id} viewBox="0 0 360 220" fill="none" role={label ? 'img' : undefined} aria-hidden={label ? undefined : true}>
  {#if label}<title>{label}</title>{/if}
  {#if id === 'math'}
    <MathModels {time} {variant}/>
  {:else if id === 'physics' && variant === 0}
    <path class="terrain" d={track+' L380 220H-20Z'}/>
    {#each [0,1,2,3,4,5,6] as i}
      {@const x = 380 - ((distance+i*63)%441)}
      <path class="fine" d={'M'+x+' '+(155+slope(distance+x-150)-slope(distance))+' l-6 4'}/>
    {/each}
    <g transform={'translate(150 147) rotate('+tilt+')'}>
      <path class="ink" d="M-28 0h58q14 0 16-9 M-20 -8v7m43-7v7"/>
      <path class="seat" d="M-25 -10h56"/>
      <Stick x={-8} y={-13} pose="sled" scale={.83}
        armPaths={['M-4 -42L8 -27l23 3','M4 -42L16 -30l19 6']}
        legPaths={['M-3 0L11 -13l13 16','M3 0L23 -13l15 16']}/>
      <path class="fine" d="M18 -33 Q37 -21 42 -9"/>
    </g>
  {:else if id === 'physics'}
    <Stick x={88} y={147} pose="stand" armPaths={['M-4 -42L-15 -22l2 21',arm(31,-39+Math.sin(time*1.4))]}/>
    <circle class="instrument" cx="120" cy={105+Math.sin(time*1.4)} r="6"/>
    <path class="ground" d="M49 191h254"/>
    {#if variant === 1}
      <path class="ink" d="M165 190V45h71m-87 145h33"/>
      <g transform={'rotate('+pendulum+' 224 46)'}>
        <path class="fine" d="M224 46v89"/>
        <circle class="instrument" cx="224" cy="145" r="11"/>
      </g>
    {:else}
      <path class="ink" d="M161 110v38h138m-129 0v42m118-42v42"/>
      <path class="ink" d={coils}/>
      <rect class="instrument" x={springEnd} y="112" width="35" height="35" rx="2"/>
    {/if}
  {:else}
    <path class="desk" d="M109 145h197m-181 0v45m167-45v45 M50 152h40m-33 0v38m26-38v38"/>
    <rect class="monitor" x="137" y="48" width="166" height="83" rx="5"/>
    <path class="ink" d="M219 132v11m-14 0h29 M107 141h33"/>
    <Stick x={67} y={149} legPaths={['M-3 0l23 1 2 38','M3 0l30 0 6 39']} armPaths={['M-4 -42l18 26 23 6',arm(46,-10+keyPress*2)]}/>
    {#if variant === 0}
      {#each [4,2,1] as mask,i}
        <rect class:lit={bits & mask} class="cell" x={158+i*46} y="72" width="30" height="35" rx="2"/>
        <text x={173+i*46} y="96">{bits & mask ? 1 : 0}</text>
      {/each}
    {:else if variant === 1}
      {#each [7,2] as n,i}
        {@const x = i ? 249-66*pos : 183+66*pos}
        {@const y = 88+(i ? 16 : -16)*Math.sin(Math.PI*pos)}
        <rect class="cell" class:lit={!i} x={x-14} y={y-13} width="28" height="26" rx="2"/>
        <text x={x} y={y+6}>{n}</text>
      {/each}
    {:else}
      <path class="fine" d="M165 107l59-29 62 29"/>
      {#each [[165,107],[224,78],[286,107]] as node}
        <rect class="cell" x={node[0]-7} y={node[1]-6} width="14" height="12" rx="2"/>
      {/each}
      <circle class="instrument" cx={packetX} cy={packetY} r="4"/>
    {/if}
  {/if}
</svg>
{/if}

<style>
  svg {display:block;width:100%;height:100%;stroke-linecap:round;stroke-linejoin:round}
  .math {background-color:#f6f6ee;background-image:linear-gradient(#8d947115 1px,transparent 1px),linear-gradient(90deg,#8d947115 1px,transparent 1px);background-size:18px 18px}
  .physics {background:linear-gradient(165deg,#f7f9f7,#e9efe9)}
  .cs {background:#eeeff1}
  .monitor,.cell {fill:var(--sn-white);stroke:var(--sn-grid-strong);stroke-width:1.8}
  .monitor {stroke:var(--sn-ink);stroke-width:2.5}
  .ink,.seat,.desk,.instrument {stroke:var(--sn-ink);stroke-width:2.4}
  .seat {stroke-width:3.6}
  .fine,.ground {stroke:var(--sn-grid-strong);stroke-width:1.7}
  .terrain {fill:#e6ede0;stroke:#77876d;stroke-width:1.8}
  .instrument,.lit {fill:var(--sn-lime)}
  text {fill:var(--sn-ink);font:18px var(--sn-mono);text-anchor:middle}
</style>
