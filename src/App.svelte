<script lang="ts">
  import Header from './lib/new/Header.svelte';
  import Footer from './lib/new/Footer.svelte';
  import VariantDialog from './lib/new/VariantDialog.svelte';
  import SearchDialog from './lib/new/SearchDialog.svelte';
  import Home from './pages/Home.svelte';
  import Subject from './pages/Subject.svelte';
  import TopicPage from './pages/TopicPage.svelte';
  import Trainer from './pages/Trainer.svelte';
  import Variant from './pages/Variant.svelte';
  import Dashboard from './pages/Dashboard.svelte';
  import Theory from './pages/Theory.svelte';
  import TheoryIndex from './pages/TheoryIndex.svelte';
  import NotesIndex from './pages/NotesIndex.svelte';
  import Note from './pages/Note.svelte';
  import Bank from './pages/Bank.svelte';
  import Board from './pages/Board.svelte';
  import Legal from './pages/Legal.svelte';
  import NotFound from './pages/NotFound.svelte';
  import { nav } from './lib/router.svelte';

  const route = $derived(nav.route);
  let variantOpen = $state(false);
  let searchOpen = $state(false);

  const openVariant = (): void => {
    variantOpen = true;
  };

  const openSearch = (): void => {
    searchOpen = true;
  };
</script>

<div class="sn" class:workspace={route.name === 'board'}>
  <Header onvariant={openVariant} onsearch={openSearch} />

  <main class="sn-main">
    {#if route.name === 'home'}
      <Home onvariant={openVariant} />
    {:else if route.name === 'subject'}
      <Subject id={route.id} />
    {:else if route.name === 'topic'}
      {#key route.id + route.index}
        <TopicPage id={route.id} index={route.index} />
      {/key}
    {:else if route.name === 'bank'}
      <Bank />
    {:else if route.name === 'bankSubject'}
      {#key route.id}
        <Bank id={route.id} />
      {/key}
    {:else if route.name === 'bankNumber'}
      {#key route.id + route.no}
        <Bank id={route.id} no={route.no} />
      {/key}
    {:else if route.name === 'bankTopic'}
      {#key route.id + route.no + route.topic}
        <Bank id={route.id} no={route.no} topic={route.topic} />
      {/key}
    {:else if route.name === 'board'}
      <Board board={route.board} />
    {:else if route.name === 'trainer'}
      <Trainer subject={route.subject} topic={route.topic} review={route.review} />
    {:else if route.name === 'variant'}
      {#key route.number + route.subject}
        <Variant number={route.number} subject={route.subject} />
      {/key}
    {:else if route.name === 'theory'}
      <TheoryIndex subject={route.subject} />
    {:else if route.name === 'theoryArticle'}
      {#key route.id + route.slug}
        <Theory id={route.id} slug={route.slug} />
      {/key}
    {:else if route.name === 'notes'}
      <NotesIndex subject={route.subject} />
    {:else if route.name === 'note'}
      {#key route.subject + route.slug}
        <Note subject={route.subject} slug={route.slug} />
      {/key}
    {:else if route.name === 'dashboard'}
      <Dashboard onvariant={openVariant} />
    {:else if route.name === 'legal'}
      <Legal />
    {:else}
      <NotFound />
    {/if}
  </main>

  {#if route.name !== 'board'}
    <Footer onvariant={openVariant} onsearch={openSearch} />
  {/if}
  <VariantDialog open={variantOpen} onclose={() => (variantOpen = false)} />
  <SearchDialog open={searchOpen} onclose={() => (searchOpen = false)} />
</div>

<style>
  .sn.workspace :global(.sn-main) {
    padding: 0;
    min-height: 0;
  }
</style>
