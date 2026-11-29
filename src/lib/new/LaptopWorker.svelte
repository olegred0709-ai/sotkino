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
  viewBox="76 26 332 222"
  fill="none"
  role={label ? 'img' : undefined}
  aria-hidden={label ? undefined : 'true'}
  style:height={height}
  style:width={width}
>
  {#if label}<title>{label}</title>{/if}

  <g class="scene">
    <!-- офисный стул на колёсиках -->
    <g class="chair" stroke="var(--sn-ink)" stroke-linecap="round" fill="none">
      <path d="M108 98C98 118, 98 148, 106 168" stroke-width="13" />
      <path d="M94 173H176" stroke-width="14" />
      <path d="M136 180V208" stroke-width="8" />
      <path d="M136 208L106 226M136 208L122 231M136 208L150 231M136 208L166 226" stroke-width="6" />
      <circle cx="106" cy="229" r="4.5" fill="var(--sn-ink)" stroke="none" />
      <circle cx="122" cy="234" r="4.5" fill="var(--sn-ink)" stroke="none" />
      <circle cx="150" cy="234" r="4.5" fill="var(--sn-ink)" stroke="none" />
      <circle cx="166" cy="229" r="4.5" fill="var(--sn-ink)" stroke="none" />
    </g>

    <!-- стол: столешница уходит за спину, одна видимая ножка -->
    <g class="desk" fill="var(--sn-ink)">
      <rect x="160" y="143" width="248" height="9" rx="3" />
      <rect x="392" y="152" width="8" height="86" rx="3" />
    </g>

    <!-- человек: сидит, наклонившись к ноутбуку -->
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
        d="M164 104C182 116, 200 126, 218 130"
        stroke="var(--sn-ink)"
        stroke-width="15"
        stroke-linecap="round"
      />
    </g>

    <!-- ноутбук: основание на столе и наклонённый экран -->
    <g class="laptop" fill="var(--sn-ink)">
      <path d="M286 143L352 143L346 135H292Z" />
      <path d="M332 136H352L372 84L352 78Z" />
    </g>

    <!-- рука на клавиатуре -->
    <g class="typing">
      <path
        class="forearm"
        d="M218 130L288 128"
        stroke="var(--sn-ink)"
        stroke-width="13"
        stroke-linecap="round"
      />
      <circle class="hand" cx="296" cy="129" r="10" fill="var(--sn-ink)" />
    </g>

    <!-- кружка -->
    <g class="mug" fill="var(--sn-ink)">
      <rect x="362" y="122" width="22" height="21" rx="5" />
      <path d="M384 128C394 128, 394 139, 384 139" stroke="var(--sn-ink)" stroke-width="4" fill="none" />
    </g>

    <!-- пар -->
    <g class="steam" stroke="var(--sn-muted)" stroke-width="2" stroke-linecap="round" fill="none">
      <path d="M368 116C364 108, 372 102, 367 94" />
      <path d="M377 116C373 106, 381 100, 376 90" />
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

  .scene {
    transform-box: view-box;
    transform-origin: 240px 240px;
    animation: worker-breathe 3.4s ease-in-out infinite;
  }

  .head-motion {
    transform-box: view-box;
    transform-origin: 148px 92px;
    animation: worker-nod 3.4s ease-in-out infinite;
  }

  .typing {
    transform-box: view-box;
    transform-origin: 218px 130px;
    animation: worker-tap 0.52s ease-in-out infinite;
  }

  .steam path {
    animation: worker-steam 3.6s ease-in-out infinite;
  }

  .steam path:nth-child(2) {
    animation-delay: 0.8s;
  }

  @keyframes worker-breathe {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-1.5px); }
  }

  @keyframes worker-nod {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(2.2deg); }
  }

  @keyframes worker-tap {
    0%, 100% { transform: rotate(-0.9deg); }
    50% { transform: rotate(0.9deg); }
  }

  @keyframes worker-steam {
    0% { opacity: 0.1; transform: translateY(3px); }
    45% { opacity: 0.5; transform: translateY(-2px); }
    75% { opacity: 0.22; transform: translateY(-4px); }
    100% { opacity: 0.1; transform: translateY(-6px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .scene,
    .head-motion,
    .typing,
    .steam path {
      animation: none !important;
      transform: none !important;
      opacity: 1;
    }
  }
</style>
