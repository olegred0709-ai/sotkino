<script lang="ts">
  /**
   * Стикмен для иллюстраций предметов. Тот же персонаж, что и в SVG-маскоте:
   * идеально круглая пустая голова, толстые графитовые линии, круглые концы,
   * зазор между головой и туловищем. Координаты локальные: таз в (0, 0),
   * голова в (0, −58), рост около 110 единиц.
   */
  type Pose = 'stand' | 'skate' | 'sled' | 'hang' | 'climb' | 'juggle' | 'reach' | 'run';

  let {
    pose = 'stand',
    x = 0,
    y = 0,
    scale = 1,
    flip = false,
    rotate = 0,
    armPaths,
    legPaths,
  }: {
    pose?: Pose;
    x?: number;
    y?: number;
    scale?: number;
    flip?: boolean;
    rotate?: number;
    armPaths?: [string, string];
    legPaths?: [string, string];
  } = $props();

  const POSES: Record<Pose, { arms: [string, string]; legs: [string, string] }> = {
    stand: {
      arms: ['M-4 -42 L-14 -18 L-16 4', 'M4 -42 L14 -18 L16 4'],
      legs: ['M-3 0 L-7 22 L-9 44', 'M3 0 L7 22 L9 44'],
    },
    skate: {
      arms: ['M-4 -42 L-22 -36 L-34 -22', 'M4 -42 L22 -36 L34 -22'],
      legs: ['M-3 1 L-14 14 L-16 30', 'M3 1 L16 16 L24 28'],
    },
    sled: {
      arms: ['M-4 -42 L-20 -46 L-34 -36', 'M4 -42 L20 -46 L34 -36'],
      legs: ['M-3 0 L16 -12 L27 5', 'M3 0 L24 -9 L34 7'],
    },
    hang: {
      arms: ['M-4 -42 L-18 -64 L-20 -86', 'M4 -42 L18 -64 L20 -86'],
      legs: ['M-3 0 L-7 20 L-4 38', 'M3 0 L7 20 L4 38'],
    },
    climb: {
      arms: ['M-4 -42 L-16 -60 L-22 -78', 'M4 -42 L14 -26 L18 -12'],
      legs: ['M-3 0 L-14 10 L-20 -2', 'M3 0 L10 20 L14 38'],
    },
    juggle: {
      arms: ['M-4 -42 L-18 -50 L-30 -36', 'M4 -42 L18 -50 L30 -36'],
      legs: ['M-3 0 L-7 22 L-9 44', 'M3 0 L7 22 L9 44'],
    },
    reach: {
      arms: ['M-4 -42 L-14 -24 L-18 -6', 'M4 -42 L26 -50 L46 -58'],
      legs: ['M-4 0 L-10 22 L-13 44', 'M4 0 L9 22 L12 44'],
    },
    run: {
      arms: ['M-4 -42 L-18 -30 L-10 -18', 'M4 -42 L18 -30 L30 -20'],
      legs: ['M-3 0 L-18 12 L-24 28', 'M3 0 L16 18 L22 36'],
    },
  };

  const parts = $derived(POSES[pose]);
  const mirror = $derived(flip ? -scale : scale);
</script>

<g class="stick {pose}" transform="translate({x} {y}) scale({mirror} {scale}) rotate({rotate})">
  {#each legPaths ?? parts.legs as d, i (i)}
    <path class="limb leg" d={d} />
  {/each}
  <path class="limb torso" d="M0 -45V0" />
  {#each armPaths ?? parts.arms as d, i (i)}
    <path class="limb arm" d={d} />
  {/each}
  <circle class="head" cx="0" cy="-58" r="13" />
</g>

<style>
  .limb {
    fill: none;
    stroke: var(--sn-ink, #171717);
    stroke-width: 5.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .head {
    fill: var(--sn-paper, #f7f6f2);
    stroke: var(--sn-ink, #171717);
    stroke-width: 5.5;
  }
</style>
