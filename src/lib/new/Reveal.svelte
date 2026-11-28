<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  let {
    children,
    delay = 0,
  }: { children: Snippet; delay?: number } = $props();

  let node: HTMLDivElement;

  onMount(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.style.setProperty('--sn-delay', `${delay}ms`);
          node.classList.add('is-in');
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px' },
    );
    io.observe(node);
    return () => io.disconnect();
  });
</script>

<div class="sn-reveal" bind:this={node}>
  {@render children()}
</div>
