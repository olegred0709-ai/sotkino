<script lang="ts">
  import Stage from '../stickman/Stage.svelte';
  import { EDU_SCENES, CHARACTERS, cast as makeCast } from '../stickman/edu-scenes';
  import type { Subject } from '../data';
  import Icon from './Icon.svelte';
  import { href } from '../router.svelte';

  let { subject, index = 0 }: { subject: Subject; index?: number } = $props();

  const scene = $derived(EDU_SCENES[subject.scene]);
  const cast = $derived(makeCast({ me: CHARACTERS[subject.character] }));
</script>

<a
  class="subject"
  href={href(`/${subject.id}`)}
  style:--accent={subject.accent}
  style:--accent-soft={subject.accentSoft}
  style:--ink={subject.ink}
>
  <div class="art">
    <span class="index">0{index + 1}</span>
    <span class="live"><span class="dot" style:background={subject.accent}></span> в процессе</span>
    <Stage {scene} {cast} height={178} label={`Стикмен по предмету «${subject.name}»`} />
  </div>

  <div class="body">
    <div class="head">
      <h3>{subject.name}</h3>
      <span class="arrow"><Icon name="arrow-up" size={18} /></span>
    </div>
    <p class="tagline">{subject.tagline}</p>
    <div class="meta">
      <span><strong>{subject.tasks}</strong> задач</span>
      <span><strong>{subject.topics}</strong></span>
      <span><strong>{subject.students}</strong> учеников</span>
    </div>
    <div class="skills">
      {#each subject.skills.slice(0, 3) as skill (skill)}
        <span>{skill}</span>
      {/each}
    </div>
  </div>
</a>

<style>
  .subject {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: var(--radius-lg);
    border: 1px solid var(--line);
    background:
      radial-gradient(420px 240px at 50% 0%, var(--accent-soft), transparent 70%),
      linear-gradient(170deg, rgba(255, 255, 255, 0.05), transparent 45%),
      var(--panel);
    transition:
      transform 0.5s var(--ease-out),
      border-color 0.3s,
      box-shadow 0.5s var(--ease-out);
    box-shadow: var(--shadow);
  }

  .subject:hover {
    transform: translateY(-8px);
    border-color: color-mix(in srgb, var(--accent) 45%, transparent);
    box-shadow: 0 40px 80px -32px rgba(0, 0, 0, 0.95), 0 0 0 1px color-mix(in srgb, var(--accent) 20%, transparent);
  }

  .art {
    position: relative;
    padding: 18px 18px 0;
    min-height: 210px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }

  .art :global(canvas) {
    filter: drop-shadow(0 12px 20px rgba(0, 0, 0, 0.35));
  }

  .index {
    position: absolute;
    top: 20px;
    left: 22px;
    font-family: var(--display);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: color-mix(in srgb, var(--accent) 70%, white);
    opacity: 0.8;
  }

  .live {
    position: absolute;
    top: 16px;
    right: 18px;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 10px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: rgba(0, 0, 0, 0.25);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px 22px 24px;
    border-top: 1px solid var(--line);
    background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.18));
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  h3 {
    font-size: clamp(23px, 2.3vw, 30px);
  }

  .arrow {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    flex: none;
    border-radius: 50%;
    border: 1px solid var(--line);
    color: var(--muted);
    transition: all 0.35s var(--ease-spring);
  }

  .subject:hover .arrow {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--ink);
    transform: rotate(45deg);
  }

  .tagline {
    font-size: 14px;
    line-height: 1.55;
    color: var(--muted);
    min-height: 44px;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    padding-top: 12px;
    border-top: 1px dashed var(--line);
    font-size: 12px;
    color: var(--dim);
  }

  .meta strong {
    color: var(--text);
    font-weight: 600;
  }

  .skills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .skills span {
    padding: 4px 9px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 9%, transparent);
    color: color-mix(in srgb, var(--accent) 80%, white);
    font-size: 10.5px;
    font-weight: 500;
  }

  @media (max-width: 760px) {
    .art { min-height: 190px; }
  }
</style>
