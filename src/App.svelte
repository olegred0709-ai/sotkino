<script lang="ts">
  import Header from './lib/new/Header.svelte';
  import Footer from './lib/new/Footer.svelte';
  import VariantDialog from './lib/new/VariantDialog.svelte';
  import Home from './pages/Home.svelte';
  import Subject from './pages/Subject.svelte';
  import Trainer from './pages/Trainer.svelte';
  import Dashboard from './pages/Dashboard.svelte';
  import Theory from './pages/Theory.svelte';
  import NotFound from './pages/NotFound.svelte';
  import { nav } from './lib/router.svelte';

  const route = $derived(nav.route);
  let variantOpen = $state(false);

  const openVariant = (): void => {
    variantOpen = true;
  };
</script>

<div class="sn">
  <Header onvariant={openVariant} />

  <main class="sn-main">
    {#if route.name === 'home'}
      <Home onvariant={openVariant} />
    {:else if route.name === 'subject'}
      <Subject id={route.id} />
    {:else if route.name === 'trainer'}
      <Trainer />
    {:else if route.name === 'dashboard'}
      <Dashboard />
    {:else if route.name === 'theory'}
      <Theory id={route.id} />
    {:else}
      <NotFound />
    {/if}
  </main>

  <Footer onvariant={openVariant} />
  <VariantDialog open={variantOpen} onclose={() => (variantOpen = false)} />
</div>
