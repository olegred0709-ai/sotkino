<script lang="ts">
  let {
    items,
  }: { items: { label: string; href?: string }[] } = $props();
</script>

<nav class="sn-crumbs" aria-label="Хлебные крошки">
  {#each items as item, i (item.label)}
    {#if i > 0}<span class="sep">/</span>{/if}
    {#if item.href}
      <a href={item.href}>{item.label}</a>
    {:else}
      <span aria-current="page">{item.label}</span>
    {/if}
  {/each}
</nav>

<style>
  .sn-crumbs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-family: var(--sn-mono);
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--sn-dim);
  }

  a {
    color: var(--sn-muted);
    transition: color 0.2s;
  }

  a:hover {
    color: var(--sn-orange-ink);
  }

  .sep {
    color: var(--sn-grid-strong);
  }

  span[aria-current] {
    color: var(--sn-ink);
  }
</style>
