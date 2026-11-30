<script lang="ts">
  import Stick from './Stick.svelte';

  let { time, variant }: { time: number; variant: number } = $props();
  // Four quarter-turns: multiplying by i moves to the next cardinal point.
  const quarter = $derived(time / 1.85);
  const fraction = $derived(Math.min(1, (quarter % 1) / .78));
  const eased = $derived(fraction * fraction * (3 - 2 * fraction));
  const angle = $derived((Math.floor(quarter) + eased) * Math.PI / 2);
  const x = $derived(178 + 63 * Math.cos(angle));
  const y = $derived(125 - 63 * Math.sin(angle));
  const lean = $derived(4 * Math.sin(2 * Math.PI * fraction) * Math.sin(angle));

  // The sum builds one row at a time; the platform returns with the rows.
  const tiles = $derived(10 * (1 - Math.cos(time * .8)) / 2);
  const total = $derived(Math.min(10, Math.floor(tiles + .015)));
  const platformY = $derived(174 - tiles * 4.4);
  const angles = [
    { x: 286, y: 118, label: '0, 2π' },
    { x: 212, y: 51, label: 'π/2' },
    { x: 87, y: 119, label: 'π' },
    { x: 178, y: 213, label: '3π/2' },
  ];
</script>

{#if variant === 1}
  <path class="axis" d="M74 125h210m-106 62V45"/>
  <circle class="orbit" cx="178" cy="125" r="63"/>
  {#each angles as mark}
    <text x={mark.x} y={mark.y}>{mark.label}</text>
  {/each}
  <path class="radius" d={'M178 125 L'+x+' '+y}/>
  <circle class="hub" cx="178" cy="125" r="3"/>
  <g transform={'translate('+x+' '+y+')'}>
    <path class="platform" d="M-15 0h30l-3 4h-24z"/>
    <Stick pose="skate" x={0} y={-17} scale={.56} rotate={lean}/>
  </g>
{:else}
  <path class="axis" d="M64 177h237"/>
  <text class="sigma" x="97" y="148">Σ</text>
  <text class="formula" x="102" y="172">1 + 2 + 3 + 4</text>
  {#each [0,1,2,3] as row}
    {#each Array(row+1) as _, col}
      {@const index=row*(row+1)/2+col}
      {@const fill=Math.max(0,Math.min(1,tiles-index))}
      <rect class="tile" x={158+18*row} y={158-18*col-18*(1-fill)} width="16" height="16" rx="2" opacity={fill}/>
    {/each}
  {/each}
  <path class="cable" d="M267 51v125"/>
  <g transform={'translate(267 '+platformY+')'}>
    <path class="platform" d="M-19 0h38v4h-38z"/>
    <Stick pose="reach" y={-28} scale={.64} flip/>
  </g>
  <text class="formula" x="194" y="65">{total}</text>
{/if}

<style>
  .axis,.orbit,.cable {stroke:var(--sn-grid-strong);stroke-width:1.4;fill:none}
  .orbit {stroke-dasharray:3 4}
  .radius,.platform,.tile,.hub {stroke:var(--sn-ink);stroke-width:1.8}
  .platform,.tile,.hub {fill:var(--sn-lime)}
  text {text-anchor:middle;fill:var(--sn-ink);font:16px var(--sn-mono)}
  .formula {font-size:14px}
  .sigma {font:54px Georgia,serif}
</style>
