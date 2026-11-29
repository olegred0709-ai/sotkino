<script lang="ts">
  let {
    height,
    width,
    label = '',
    class: extra = '',
  }: {
    height?: number | string;
    width?: number | string;
    label?: string;
    class?: string;
  } = $props();
</script>

<svg
  class="sn-desk-writer {extra}"
  viewBox="98 54 290 232"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:height={height}
  style:width={width}
>
  {#if label}<title>{label}</title>{/if}

  <g class="scene line">
    <!-- стул -->
    <g class="chair">
      <path d="M126 116V206" stroke-width="9" />
      <path d="M120 206H184" stroke-width="10" />
      <path d="M132 212L118 272" stroke-width="9" />
      <path d="M176 212L190 272" stroke-width="9" />
      <path d="M124 242H180" stroke-width="6" />
    </g>

    <!-- стол -->
    <g class="desk">
      <path d="M168 183H368" stroke-width="7" />
      <path d="M248 187V272" stroke-width="7" />
      <path d="M356 187V272" stroke-width="7" />
    </g>

    <!-- тетрадь на столе -->
    <g class="notebook" stroke-width="4">
      <path d="M260 181L270 169H330L324 181Z" />
      <path d="M296 171V180" stroke-width="2.5" opacity="0.45" />
    </g>

    <!-- дописывающаяся строка -->
    <path
      class="ink"
      d="M268 178H318"
      stroke="var(--sn-orange)"
      stroke-width="4"
      stroke-dasharray="50"
      stroke-dashoffset="50"
    />

    <!-- человек: сидит, слегка наклонившись к тетради -->
    <g class="body">
      <path class="leg" d="M150 200H206V256" stroke-width="11" />
      <path class="foot" d="M206 256L232 260" stroke-width="10" />
      <path class="torso" d="M150 198L154 120" stroke-width="12" />
      <g class="head-motion">
        <circle class="head" cx="156" cy="92" r="24" stroke-width="11" />
      </g>
      <path class="upper-arm" d="M152 134L198 170" stroke-width="10" />

      <!-- пишущая рука и ручка -->
      <g class="write">
        <path class="forearm" d="M198 170L252 174" stroke-width="9" />
        <path
          class="pen"
          d="M240 166L268 180"
          stroke="var(--sn-orange)"
          stroke-width="4.5"
        />
      </g>
    </g>
  </g>
</svg>

<style>
  .sn-desk-writer {
    display: block;
    width: 100%;
    height: auto;
    max-width: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .line {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .notebook {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .body {
    transform-box: view-box;
    transform-origin: 150px 200px;
    animation: writer-breathe 4.8s ease-in-out infinite;
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 154px 118px;
    animation: writer-nod 6.4s ease-in-out infinite;
  }

  .write {
    transform-box: view-box;
    animation: writer-hand 3.2s ease-in-out infinite;
  }

  .ink {
    stroke-linecap: round;
    animation: writer-ink 3.2s linear infinite;
  }

  @keyframes writer-breathe {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-1.4px); }
  }

  @keyframes writer-nod {
    0%, 100% { transform: rotate(2.2deg); }
    50% { transform: rotate(3.8deg); }
  }

  @keyframes writer-hand {
    0% { transform: translate(0, 0); }
    18% { transform: translate(2.2px, -0.8px); }
    36% { transform: translate(0.6px, 0.7px); }
    54% { transform: translate(3px, -0.5px); }
    72% { transform: translate(0.5px, 0.8px); }
    100% { transform: translate(0, 0); }
  }

  @keyframes writer-ink {
    0% { stroke-dashoffset: 50; opacity: 1; }
    72% { stroke-dashoffset: 0; opacity: 1; }
    88% { stroke-dashoffset: 0; opacity: 1; }
    100% { stroke-dashoffset: 0; opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .body,
    .write,
    .ink {
      animation: none !important;
      transform: none !important;
    }

    .head-motion {
      animation: none !important;
      transform: rotate(2.2deg) !important;
    }

    .ink {
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }
</style>
