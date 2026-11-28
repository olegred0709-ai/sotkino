<script lang="ts">
  import Header from './lib/new/Header.svelte';
  import Footer from './lib/new/Footer.svelte';
  import VariantDialog from './lib/new/VariantDialog.svelte';
  import Home from './pages/Home.svelte';
  import Subject from './pages/Subject.svelte';
  import Trainer from './pages/Trainer.svelte';
  import Variant from './pages/Variant.svelte';
  import Dashboard from './pages/Dashboard.svelte';
  import Theory from './pages/Theory.svelte';
  import TheoryIndex from './pages/TheoryIndex.svelte';
  import Legal from './pages/Legal.svelte';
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
      <Trainer subject={route.subject} topic={route.topic} review={route.review} />
    {:else if route.name === 'variant'}
      {#key route.number + route.subject}
        <Variant number={route.number} subject={route.subject} />
      {/key}
    {:else if route.name === 'theory'}
      <TheoryIndex />
    {:else if route.name === 'theoryArticle'}
      <Theory id={route.id} />
    {:else if route.name === 'dashboard'}
      <Dashboard onvariant={openVariant} />
    {:else if route.name === 'legal'}
      <Legal />
    {:else}
      <NotFound />
    {/if}
  </main>

  <Footer onvariant={openVariant} />
  <VariantDialog open={variantOpen} onclose={() => (variantOpen = false)} />
</div>
