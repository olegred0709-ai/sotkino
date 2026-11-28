<script lang="ts">
  import { SUBJECTS, type SubjectId } from '../data';
  import { formatVariant, progress, setVariant } from '../learning/progress.svelte';
  import { navigate } from '../router.svelte';

  let {
    open = false,
    onclose,
  }: { open?: boolean; onclose: () => void } = $props();

  let dialog: HTMLDialogElement;
  let value = $state('');
  let subject = $state<SubjectId>('math');
  let error = $state('');
  let done = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const formatted = $derived(formatVariant(value));
  const subjectName = $derived(SUBJECTS.find((item) => item.id === subject)?.name ?? 'Математика');

  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) {
      done = false;
      error = '';
      value = progress.variant;
      subject = progress.variantSubject;
      dialog.showModal();
      setTimeout(() => dialog.querySelector<HTMLInputElement>('input')?.focus(), 40);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  $effect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  });

  function input(event: Event): void {
    const raw = (event.currentTarget as HTMLInputElement).value.replace(/\D/g, '').slice(0, 8);
    value = raw;
    error = '';
  }

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    if (value.length !== 8) {
      error = 'Номер варианта состоит из 8 цифр';
      return;
    }
    setVariant(value, subject);
    done = true;
    timer = setTimeout(() => {
      onclose();
      navigate(`/variant/${value}/${subject}`);
    }, 1100);
  }

  function close(): void {
    if (timer) clearTimeout(timer);
    onclose();
  }
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="variant-title" onclick={(e) => e.target === dialog && close()}>
  <div class="dialog-panel">
    {#if done}
      <div class="success" role="status">
        <span class="check">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m4.5 12.5 5 5L19.5 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <p class="sn-mono">Номер сохранён</p>
        <h2 id="variant-title">№ {formatted}</h2>
        <p class="text">Открываем вариант по предмету «{subjectName}».</p>
      </div>
    {:else}
      <header class="head">
        <button class="x" onclick={close} aria-label="Закрыть">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>
      </header>

      <h2 id="variant-title">Войти по номеру варианта</h2>
      <p class="text">Выбери предмет и введи 8 цифр. Номер сохранится в браузере, затем откроется мини-вариант.</p>

      <form onsubmit={submit}>
        <span class="sn-mono field-label">предмет</span>
        <div class="subject-row" role="group" aria-label="Предмет">
          {#each SUBJECTS as item (item.id)}
            <button
              type="button"
              class="subject-chip"
              class:active={subject === item.id}
              aria-pressed={subject === item.id}
              onclick={() => (subject = item.id)}
            >
              {item.name}
            </button>
          {/each}
        </div>

        <label class="sn-mono" for="variant-number">номер варианта</label>
        <div class="input-wrap" class:invalid={!!error}>
          <input
            id="variant-number"
            class="number"
            inputmode="numeric"
            autocomplete="off"
            placeholder="0000 0000"
            value={formatted}
            oninput={input}
            aria-invalid={!!error}
            aria-describedby={error ? 'variant-error' : undefined}
          />
          <span class="counter">{value.length}/8</span>
        </div>
        {#if error}
          <p class="error" id="variant-error" role="alert">{error}</p>
        {/if}

        <div class="actions">
          <button class="submit" type="submit" disabled={value.length !== 8}>
            Войти
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <button class="cancel" type="button" onclick={close}>Отмена</button>
        </div>
      </form>
    {/if}
  </div>
</dialog>

<style>
  dialog {
    width: min(520px, calc(100vw - 32px));
    padding: 0;
    border: 1px solid var(--sn-ink);
    background: var(--sn-paper);
    color: var(--sn-ink);
    border-radius: var(--sn-radius);
    overflow: hidden;
  }

  dialog[open] {
    animation: dialog-in 0.4s var(--sn-ease);
  }

  dialog::backdrop {
    background: rgba(23, 23, 23, 0.42);
    backdrop-filter: blur(3px);
  }

  .dialog-panel {
    padding: clamp(24px, 5vw, 42px);
    background: var(--sn-white);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-bottom: 8px;
  }

  .x {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper);
    color: var(--sn-ink);
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  }

  .x:hover {
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  h2 {
    margin-bottom: 14px;
    font-size: clamp(28px, 4vw, 38px);
    line-height: 0.98;
    letter-spacing: -0.055em;
  }

  .text {
    max-width: 390px;
    font-size: 14px;
    line-height: 1.55;
    color: var(--sn-muted);
  }

  form {
    margin-top: 24px;
  }

  .field-label {
    display: block;
    margin-bottom: 7px;
    color: var(--sn-dim);
    font-size: 10px;
  }

  .subject-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-bottom: 18px;
  }

  .subject-chip {
    padding: 7px 11px;
    border: 1px solid var(--sn-grid);
    background: var(--sn-paper);
    color: var(--sn-muted);
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .subject-chip:hover {
    border-color: var(--sn-ink);
    color: var(--sn-ink);
  }

  .subject-chip.active {
    border-color: var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
  }

  label {
    display: block;
    margin-bottom: 8px;
    color: var(--sn-dim);
    font-size: 10px;
  }

  .input-wrap {
    display: flex;
    align-items: baseline;
    gap: 10px;
    border-bottom: 2px solid var(--sn-ink);
    padding-bottom: 10px;
    transition: border-color 0.2s;
  }

  .input-wrap:focus-within {
    border-color: var(--sn-orange);
  }

  .input-wrap.invalid {
    border-color: var(--sn-orange);
  }

  .number {
    width: 100%;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: none;
    font-family: var(--sn-mono);
    font-size: clamp(24px, 5vw, 34px);
    letter-spacing: 0.08em;
    color: var(--sn-ink);
  }

  .number::placeholder {
    color: var(--sn-grid-strong);
  }

  .counter {
    flex: none;
    font-family: var(--sn-mono);
    font-size: 9px;
    color: var(--sn-dim);
  }

  .error {
    margin-top: 8px;
    font-size: 12px;
    color: var(--sn-orange-ink);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 28px;
  }

  .submit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 52px;
    padding: 14px 28px;
    border: 1px solid var(--sn-ink);
    background: var(--sn-ink);
    color: var(--sn-paper);
    font-family: var(--sn-body);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.25s, border-color 0.25s;
  }

  .submit:hover:not(:disabled) {
    background: var(--sn-orange-ink);
    border-color: var(--sn-orange-ink);
  }

  .submit:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .cancel {
    padding: 10px 0;
    border: 0;
    background: none;
    font-size: 13px;
    color: var(--sn-muted);
    cursor: pointer;
  }

  .cancel:hover {
    color: var(--sn-ink);
  }

  .success {
    text-align: center;
    padding: 10px 0 2px;
  }

  .check {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    margin: 0 auto 22px;
    border: 1px solid var(--sn-orange);
    color: var(--sn-orange-ink);
    border-radius: 50%;
    animation: pop 0.45s var(--sn-ease);
  }

  .success .sn-mono {
    color: var(--sn-orange-ink);
    font-size: 10px;
  }

  .success h2 {
    margin: 10px 0 12px;
    font-size: clamp(34px, 6vw, 48px);
  }

  .success .text {
    margin-inline: auto;
  }

  @keyframes dialog-in {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.99);
    }
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.6);
    }
  }

  @media (max-width: 480px) {
    .actions {
      flex-direction: column-reverse;
      align-items: stretch;
    }

    .cancel {
      text-align: center;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog[open],
    .check {
      animation: none;
    }
  }
</style>
