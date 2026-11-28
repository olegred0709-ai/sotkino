<script lang="ts">
  import { WEEK } from '../data';

  let { compact = false }: { compact?: boolean } = $props();
  const max = Math.max(...WEEK.map((d) => d.minutes));
</script>

<div class="chart" class:compact>
  {#each WEEK as day (day.day)}
    <div class="col">
      <span class="val">{day.minutes}</span>
      <div class="bar-wrap">
        <div class="bar" style:height="{Math.round((day.minutes / max) * 100)}%">
          <span class="cap"></span>
        </div>
      </div>
      <span class="label">{day.day}</span>
    </div>
  {/each}
</div>

<style>
  .chart {
    display: flex;
    align-items: flex-end;
    gap: clamp(8px, 2vw, 18px);
    height: 190px;
  }

  .compact {
    height: 130px;
  }

  .col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    height: 100%;
    gap: 8px;
  }

  .val {
    font-family: var(--display);
    font-size: 10px;
    font-weight: 600;
    color: var(--dim);
    opacity: 0;
    transition: opacity 0.2s;
  }

  .col:hover .val {
    opacity: 1;
    color: var(--lime);
  }

  .bar-wrap {
    flex: 1;
    width: 100%;
    display: flex;
    align-items: flex-end;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.025);
    overflow: hidden;
  }

  .bar {
    position: relative;
    width: 100%;
    min-height: 4px;
    border-radius: 8px 8px 0 0;
    background: linear-gradient(180deg, var(--lime), rgba(200, 245, 60, 0.25));
    transition: height 0.8s var(--ease-out), filter 0.2s;
    animation: grow 1s var(--ease-out) both;
    transform-origin: bottom;
  }

  .col:hover .bar {
    filter: brightness(1.25) drop-shadow(0 0 10px rgba(200, 245, 60, 0.4));
  }

  .cap {
    position: absolute;
    inset: 0 0 auto;
    height: 2px;
    background: #eaff9a;
    border-radius: 2px;
  }

  .label {
    font-size: 11px;
    color: var(--dim);
  }

  @keyframes grow {
    from {
      transform: scaleY(0.05);
      opacity: 0.4;
    }
  }
</style>
