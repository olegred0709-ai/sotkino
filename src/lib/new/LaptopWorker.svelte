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
  class="sn-laptop-worker {extra}"
  viewBox="98 54 290 232"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:height={height}
  style:width={width}
>
  {#if label}<title>{label}</title>{/if}

  <g class="scene line">
    <!-- офисный стул на колёсиках -->
    <g class="chair">
      <path d="M127 122L124 200" stroke-width="9" />
      <path d="M116 204H176" stroke-width="10" />
      <path d="M136 210V240" stroke-width="7" />
      <path d="M136 240L114 254M136 240L128 257M136 240L148 257M136 240L160 254" stroke-width="6" />
      <circle cx="113" cy="257" r="4" fill="var(--sn-ink)" stroke="none" />
      <circle cx="127" cy="261" r="4" fill="var(--sn-ink)" stroke="none" />
      <circle cx="149" cy="261" r="4" fill="var(--sn-ink)" stroke="none" />
      <circle cx="161" cy="257" r="4" fill="var(--sn-ink)" stroke="none" />
    </g>

    <!-- стол -->
    <g class="desk">
      <path d="M168 183H368" stroke-width="7" />
      <path d="M248 187V272" stroke-width="7" />
      <path d="M356 187V272" stroke-width="7" />
    </g>

    <!-- ноутбук -->
    <g class="laptop" stroke-width="4">
      <path d="M244 183L250 174H306L312 183Z" />
      <path d="M294 174H306L324 128L312 124Z" />
      <path d="M254 179H298" stroke-width="2.5" opacity="0.5" />
    </g>

    <!-- кружка -->
    <g class="mug" stroke-width="4">
      <path d="M320 164H340V183H320Z" />
      <path d="M340 168C348 168, 348 178, 340 178" />
    </g>

    <!-- пар -->
    <g class="steam" stroke="var(--sn-muted)" stroke-width="2.5">
      <path d="M325 158C321 151, 329 146, 325 139" />
      <path d="M334 158C330 149, 338 144, 334 137" />
    </g>

    <!-- человек: сидит, наклонившись к экрану -->
    <g class="body">
      <path class="leg" d="M150 200H206V256" stroke-width="11" />
      <path class="foot" d="M206 256L232 260" stroke-width="10" />
      <path class="torso" d="M150 198L158 120" stroke-width="12" />
      <g class="head-motion">
        <circle class="head" cx="160" cy="92" r="24" stroke-width="11" />
      </g>

      <path class="upper-arm" d="M160 136L208 162" stroke-width="10" />
      <path class="upper-arm far" d="M152 142L196 174" stroke-width="10" />

      <!-- руки на клавиатуре -->
      <g class="arm near">
        <path class="forearm" d="M208 162L272 172" stroke-width="9" />
      </g>
      <g class="arm far">
        <path class="forearm" d="M196 174L254 181" stroke-width="9" />
      </g>
    </g>
  </g>
</svg>

<style>
  .sn-laptop-worker {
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

  .laptop,
  .mug {
    stroke: var(--sn-ink);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .body {
    transform-box: view-box;
    transform-origin: 150px 200px;
    animation: worker-breathe 4.4s ease-in-out infinite;
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 158px 118px;
    animation: worker-nod 5.6s ease-in-out infinite;
  }

  .arm.near {
    transform-box: view-box;
    transform-origin: 208px 162px;
    animation: worker-tap 0.34s ease-in-out infinite;
  }

  .arm.far {
    transform-box: view-box;
    transform-origin: 196px 174px;
    animation: worker-tap 0.34s ease-in-out infinite;
    animation-delay: -0.17s;
  }

  .steam path {
    animation: worker-steam 4.2s ease-in-out infinite;
  }

  .steam path:nth-child(2) {
    animation-delay: 0.9s;
  }

  @keyframes worker-breathe {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-1.4px); }
  }

  @keyframes worker-nod {
    0%, 100% { transform: rotate(2.4deg); }
    50% { transform: rotate(3.6deg); }
  }

  @keyframes worker-tap {
    0%, 100% { transform: rotate(0deg); }
    45% { transform: rotate(1.8deg); }
    70% { transform: rotate(0.4deg); }
  }

  @keyframes worker-steam {
    0% { opacity: 0.15; transform: translateY(2px); }
    45% { opacity: 0.55; transform: translateY(-2px); }
    80% { opacity: 0.2; transform: translateY(-4px); }
    100% { opacity: 0.15; transform: translateY(-5px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .body,
    .arm.near,
    .arm.far,
    .steam path {
      animation: none !important;
      transform: none !important;
    }

    .head-motion {
      animation: none !important;
      transform: rotate(2.4deg) !important;
    }

    .steam path {
      opacity: 1;
    }
  }
</style>
