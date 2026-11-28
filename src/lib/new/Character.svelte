<script lang="ts">
  let {
    pose = 'idle',
    mx = 0,
    my = 0,
    animated = true,
    label = '',
    class: extra = '',
    x,
    y,
    width,
    height,
  }: {
    pose?: 'idle' | 'point' | 'wave' | 'think';
    mx?: number;
    my?: number;
    animated?: boolean;
    label?: string;
    class?: string;
    x?: number | string;
    y?: number | string;
    width?: number | string;
    height?: number | string;
  } = $props();

  const arms = $derived({
    idle: {
      left: 'M106 176 L70 230 L58 296',
      right: 'M154 176 L190 230 L202 296',
    },
    point: {
      left: 'M106 176 L62 168 L16 130',
      right: 'M154 176 L196 232 L206 300',
    },
    wave: {
      left: 'M106 176 L70 230 L58 296',
      right: 'M154 176 L198 138 L216 78',
    },
    think: {
      left: 'M106 176 L80 230 L48 292',
      right: 'M154 176 L180 128 L146 84',
    },
  }[pose]);
</script>

<svg
  class="sn-character {pose} {extra}"
  class:animated
  viewBox="0 0 260 540"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:--mx={mx}
  style:--my={my}
  style:width={width || height ? undefined : '100%'}
  style:height={width || height ? undefined : 'auto'}
  {x}
  {y}
  {width}
  {height}
>
  {#if label}<title>{label}</title>{/if}

  <g class="figure-reaction">
    <g class="figure-idle">
      <g class="head-motion">
        <circle class="stroke draw head" cx="130" cy="64" r="50" pathLength="1" />
      </g>

      <g class="torso-motion">
        <path class="stroke draw torso" d="M130 134V302" pathLength="1" />
      </g>

      <g class="arm-motion arm-left-motion">
        <path class="stroke draw arm arm-left" d={arms.left} pathLength="1" />
      </g>

      <g class="arm-motion arm-right-motion">
        <path class="stroke draw arm arm-right" d={arms.right} pathLength="1" />
      </g>

      <g class="leg-motion leg-left-motion">
        <path class="stroke draw leg leg-left" d="M112 322 L96 414 L88 502" pathLength="1" />
      </g>

      <g class="leg-motion leg-right-motion">
        <path class="stroke draw leg leg-right" d="M148 322 L164 414 L172 502" pathLength="1" />
      </g>
    </g>
  </g>
</svg>

<style>
  .sn-character {
    display: block;
    overflow: visible;
    pointer-events: none;
  }

  .stroke {
    stroke: var(--sn-ink, #171717);
    stroke-width: 18;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .figure-reaction {
    transform-box: view-box;
    transform-origin: 130px 510px;
    transform: translateY(calc(var(--my, 0) * 2px)) rotate(calc(var(--mx, 0) * 1.15deg));
    transition: transform 0.8s var(--sn-ease);
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 130px 110px;
    transform: translate(calc(var(--mx, 0) * 3px), calc(var(--my, 0) * 2px)) rotate(calc(var(--mx, 0) * 3.2deg));
    transition: transform 0.8s var(--sn-ease);
  }

  .torso-motion {
    transform-box: view-box;
    transform-origin: 130px 302px;
    transform: rotate(calc(var(--mx, 0) * -0.6deg));
    transition: transform 0.8s var(--sn-ease);
  }

  .arm-motion,
  .leg-motion {
    transform-box: view-box;
  }

  .arm-left-motion {
    transform-origin: 106px 176px;
    animation: arm-left-idle 5.2s ease-in-out infinite;
  }

  .arm-right-motion {
    transform-origin: 154px 176px;
    animation: arm-right-idle 4.6s ease-in-out infinite;
  }

  .figure-idle {
    animation: figure-idle 6s ease-in-out infinite;
  }

  .wave .arm-right-motion {
    animation: wave 1.9s ease-in-out infinite;
  }

  .point .arm-left-motion {
    animation: point 4.8s ease-in-out infinite;
  }

  .think .head-motion {
    animation: think-head 5s ease-in-out infinite;
  }

  .point .arm-right-motion,
  .wave .arm-left-motion,
  .think .arm-left-motion {
    animation-name: arm-right-idle;
  }

  .animated .draw {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: draw 1.15s var(--sn-ease, cubic-bezier(0.22, 1, 0.36, 1)) forwards;
  }

  .animated .head { animation-delay: 0.05s; }
  .animated .torso { animation-delay: 0.28s; }
  .animated .arm-left { animation-delay: 0.48s; }
  .animated .arm-right { animation-delay: 0.6s; }
  .animated .leg-left { animation-delay: 0.38s; }
  .animated .leg-right { animation-delay: 0.44s; }

  @keyframes draw {
    to { stroke-dashoffset: 0; }
  }

  @keyframes figure-idle {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-5px); }
  }

  @keyframes arm-left-idle {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(1.4deg); }
  }

  @keyframes arm-right-idle {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-1.2deg); }
  }

  @keyframes wave {
    0%, 100% { transform: rotate(0deg); }
    25% { transform: rotate(-17deg); }
    50% { transform: rotate(9deg); }
    75% { transform: rotate(-12deg); }
  }

  @keyframes point {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-2.5deg); }
  }

  @keyframes think-head {
    0%, 100% { transform: rotate(-2deg); }
    50% { transform: rotate(3deg); }
  }

  @media (prefers-reduced-motion: reduce) {
    .figure-idle,
    .arm-left-motion,
    .arm-right-motion,
    .head-motion,
    .torso-motion,
    .figure-reaction {
      animation: none !important;
      transform: none !important;
    }

    .animated .draw {
      stroke-dasharray: none;
      stroke-dashoffset: 0;
      animation: none;
    }
  }
</style>
