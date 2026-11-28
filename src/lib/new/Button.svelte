<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    children,
    variant = 'primary',
    href,
    onclick,
    arrow = false,
    size = 'md',
    type = 'button',
    disabled = false,
    ariaLabel,
  }: {
    children: Snippet;
    variant?: 'primary' | 'ghost' | 'text';
    href?: string;
    onclick?: (e: MouseEvent) => void;
    arrow?: boolean;
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit';
    disabled?: boolean;
    ariaLabel?: string;
  } = $props();

  function press(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'sn-ripple';
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 600);
    onclick?.(event);
  }
</script>

{#snippet content()}
  <span class="label">{@render children()}</span>
  {#if arrow}
    <svg class="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  {/if}
{/snippet}

{#if href}
  <a class="sn-btn {variant} {size}" {href} onclick={press} aria-label={ariaLabel} data-disabled={disabled}>
    {@render content()}
  </a>
{:else}
  <button class="sn-btn {variant} {size}" {type} onclick={press} {disabled} aria-label={ariaLabel}>
    {@render content()}
  </button>
{/if}

<style>
  .sn-btn {
    --btn-bg: var(--sn-ink);
    --btn-fg: var(--sn-paper);
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 54px;
    padding: 14px 24px;
    border: 1px solid var(--btn-bg);
    border-radius: 2px;
    background: var(--btn-bg);
    color: var(--btn-fg);
    font-family: var(--sn-body);
    font-size: 14px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.01em;
    white-space: nowrap;
    cursor: pointer;
    overflow: hidden;
    transition:
      background 0.35s var(--sn-ease),
      color 0.35s var(--sn-ease),
      border-color 0.35s var(--sn-ease),
      transform 0.35s var(--sn-ease);
  }

  .sn-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--sn-orange);
    transform: translateY(102%);
    transition: transform 0.45s var(--sn-ease);
    z-index: 0;
  }

  .sn-btn:hover::after {
    transform: translateY(0);
  }

  .sn-btn:hover {
    border-color: var(--sn-orange);
    color: #fff;
  }

  .sn-btn:active {
    transform: scale(0.985);
  }

  .sn-btn:disabled,
  .sn-btn[data-disabled='true'] {
    opacity: 0.4;
    pointer-events: none;
  }

  .label,
  .arrow {
    position: relative;
    z-index: 1;
  }

  .arrow {
    transition: transform 0.35s var(--sn-ease);
  }

  .sn-btn :global(.sn-ripple) {
    position: absolute;
    z-index: 2;
    width: 14px;
    height: 14px;
    margin: -7px 0 0 -7px;
    border: 1.5px solid currentColor;
    border-radius: 50%;
    background: color-mix(in srgb, currentColor 22%, transparent);
    pointer-events: none;
    animation: sn-ripple 0.55s var(--sn-ease) forwards;
  }

  @keyframes sn-ripple {
    from {
      opacity: 0.9;
      transform: scale(0.4);
    }
    to {
      opacity: 0;
      transform: scale(5);
    }
  }

  .sn-btn:hover .arrow {
    transform: translateX(4px);
  }

  .ghost {
    --btn-bg: transparent;
    --btn-fg: var(--sn-ink);
    border-color: var(--sn-ink);
  }

  .ghost:hover {
    color: #fff;
  }

  .text {
    --btn-bg: transparent;
    --btn-fg: var(--sn-ink);
    border-color: transparent;
    padding-inline: 0;
    min-height: 40px;
    justify-content: flex-start;
  }

  .text::after {
    display: none;
  }

  .text:hover {
    color: var(--sn-orange-ink);
  }

  .sm {
    min-height: 42px;
    padding: 10px 16px;
    font-size: 12.5px;
  }

  .lg {
    min-height: 62px;
    padding: 18px 30px;
    font-size: 15px;
  }

  @media (max-width: 560px) {
    .sn-btn {
      min-height: 52px;
      padding: 13px 18px;
      white-space: normal;
      text-align: center;
    }

    .lg {
      min-height: 58px;
      padding: 16px 22px;
      font-size: 14px;
    }
  }
</style>
