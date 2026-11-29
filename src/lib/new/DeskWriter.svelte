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
  viewBox="76 26 332 222"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:height={height}
  style:width={width}
>
  {#if label}<title>{label}</title>{/if}

  <g class="scene">
    <!-- стул: спинка, сиденье, ножки -->
    <g class="chair" stroke="var(--sn-ink)" stroke-linecap="round" fill="none">
      <path d="M100 100C96 126, 96 148, 100 168" stroke-width="13" />
      <path d="M94 173H186" stroke-width="14" />
      <path d="M104 180L86 238" stroke-width="11" />
      <path d="M172 180L186 236" stroke-width="11" />
      <path d="M96 214H176" stroke-width="7" />
    </g>

    <!-- стол: столешница уходит за спину, одна видимая ножка -->
    <g class="desk" fill="var(--sn-ink)">
      <rect x="160" y="143" width="240" height="9" rx="3" />
      <rect x="384" y="152" width="8" height="86" rx="3" />
    </g>

    <!-- человек: сидит, наклонившись к тетради -->
    <g class="person">
      <path
        class="leg"
        d="M142 172H202M202 172V231M202 231H226"
        stroke="var(--sn-ink)"
        stroke-width="19"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        class="torso"
        d="M170 96C150 92, 132 104, 126 126C121 145, 122 162, 125 178L157 178C152 158, 156 128, 174 110Z"
        fill="var(--sn-ink)"
      />
      <path d="M148 86L154 102" stroke="var(--sn-ink)" stroke-width="18" stroke-linecap="round" />
      <g class="head-motion">
        <circle class="head" cx="148" cy="62" r="27" fill="var(--sn-ink)" />
      </g>
      <path
        class="upper-arm"
        d="M164 104C182 116, 200 126, 216 128"
        stroke="var(--sn-ink)"
        stroke-width="15"
        stroke-linecap="round"
      />
    </g>

    <!-- открытая тетрадь: два разворота и корешок -->
    <g class="notebook" fill="var(--sn-ink)">
      <path d="M268 141L280 124H310L308 141Z" />
      <path d="M312 141L314 124H344L356 141Z" />
    </g>

    <!-- рука с ручкой -->
    <g class="writing">
      <path
        class="forearm"
        d="M216 128L254 119"
        stroke="var(--sn-ink)"
        stroke-width="14"
        stroke-linecap="round"
      />
      <circle class="hand" cx="260" cy="117" r="9.5" fill="var(--sn-ink)" />
      <path
        class="pen"
        d="M250 88L276 132"
        stroke="var(--sn-orange)"
        stroke-width="5"
        stroke-linecap="round"
      />
    </g>

    <!-- дописывающаяся строка -->
    <path
      class="ink"
      d="M280 133H340"
      stroke="var(--sn-orange)"
      stroke-width="3"
      stroke-linecap="round"
      stroke-dasharray="60"
      stroke-dashoffset="60"
    />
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

  .scene {
    transform-box: view-box;
    transform-origin: 240px 240px;
    animation: writer-breathe 3.6s ease-in-out infinite;
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 148px 92px;
    animation: writer-nod 3.6s ease-in-out infinite;
  }

  .writing {
    transform-box: view-box;
    transform-origin: 216px 128px;
    animation: writer-hand 3.6s ease-in-out infinite;
  }

  .ink {
    animation: writer-ink 3.6s ease-in-out infinite;
  }

  @keyframes writer-breathe {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-1.5px); }
  }

  @keyframes writer-nod {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(2.4deg); }
  }

  @keyframes writer-hand {
    0% { transform: rotate(-0.8deg); }
    40% { transform: rotate(0.9deg); }
    70% { transform: rotate(0.2deg); }
    100% { transform: rotate(-0.8deg); }
  }

  @keyframes writer-ink {
    0%, 10% { stroke-dashoffset: 60; }
    60%, 88% { stroke-dashoffset: 0; }
    100% { stroke-dashoffset: 60; }
  }

  @media (prefers-reduced-motion: reduce) {
    .scene,
    .head-motion,
    .writing,
    .ink {
      animation: none !important;
      transform: none !important;
    }

    .ink {
      stroke-dashoffset: 0;
    }
  }
</style>
