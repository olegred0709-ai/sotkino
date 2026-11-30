<script lang="ts">
  let { streak = 0, size = 20 }: { streak?: number; size?: number } = $props();

  /** цвета как в «серии» TikTok: чем длиннее серия, тем «горячее» огонёк */
  const TIERS = [
    { min: 30, outer: '#e2a51a', inner: '#f7d76a' },
    { min: 14, outer: '#e07a24', inner: '#f6b877' },
    { min: 7, outer: '#d64a38', inner: '#f09686' },
    { min: 3, outer: '#8163cf', inner: '#bfa9ea' },
    { min: 1, outer: '#4f92d0', inner: '#a5c9ea' },
    { min: 0, outer: '#b9bbb2', inner: '#e8e8e1' },
  ];

  const tier = $derived(TIERS.find((item) => streak >= item.min) ?? TIERS[TIERS.length - 1]);
</script>

<svg class="sn-flame" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
  <g class="flicker">
    <path
      class="outer"
      fill={tier.outer}
      d="M12 2c.6 3.4 2.8 4.8 4.2 7.1 1 1.6 1.8 3.3 1.8 5.4a6 6 0 0 1-12 0c0-2.1.8-3.8 1.8-5.4C9.2 6.8 11.4 5.4 12 2Z"
    />
    <path
      class="inner"
      fill={tier.inner}
      d="M12 10.2c.3 1.7 1.5 2.4 2.1 3.5.4.7.7 1.5.7 2.3a2.8 2.8 0 0 1-5.6 0c0-.8.3-1.6.7-2.3.6-1.1 1.8-1.8 2.1-3.5Z"
    />
  </g>
</svg>

<style>
  .sn-flame {
    display: inline-block;
    margin-right: 3px;
    vertical-align: -0.16em;
    flex: none;
  }

  .outer,
  .inner {
    transition: fill 0.35s ease;
  }

  .flicker {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: flame-flicker 2.8s ease-in-out infinite;
  }

  @keyframes flame-flicker {
    0%,
    100% {
      transform: scale(1) rotate(0);
    }
    35% {
      transform: scale(1.03, 0.98) rotate(-1deg);
    }
    70% {
      transform: scale(0.98, 1.03) rotate(1deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .flicker {
      animation: none;
    }
  }
</style>
