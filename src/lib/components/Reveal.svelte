<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  let {
    children,
    delay = 0,
    extra = '',
    y = 30,
  }: { children: Snippet; delay?: number; extra?: string; y?: number } = $props();
  let node: HTMLDivElement;

  onMount(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.style.setProperty('--delay', `${delay}ms`);
          node.classList.add('in');
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px' },
    );
    io.observe(node);
    return () => io.disconnect();
  });
</script>

<div bind:this={node} class="reveal {extra}" style:--rise="{y}px">
  {@render children()}
</div>
