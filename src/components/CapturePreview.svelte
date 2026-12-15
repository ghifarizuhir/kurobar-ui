<script lang="ts">
  import { formatBytes } from "../core/format";

  interface Props {
    imageUrl: string;
    width: number;
    height: number;
    sizeBytes: number;
    mode: "preview" | "discarded";
    error?: string;
    shelfCount: number;
    maxItems: number;
    saving?: boolean;
    onSave: () => void;
    onDiscard: () => void;
    onUndo: () => void;
  }

  let {
    imageUrl,
    width,
    height,
    sizeBytes,
    mode,
    error = "",
    shelfCount,
    maxItems,
    saving = false,
    onSave,
    onDiscard,
    onUndo,
  }: Props = $props();

  const shelfFull = $derived(shelfCount >= maxItems);
  const footnote = $derived(
    error
      ? error
      : shelfFull
        ? "Shelf is full. Remove some items first."
        : formatBytes(sizeBytes),
  );
  const primaryLabel = $derived(
    saving ? "Saving…" : error ? "Try again" : "Save to shelf"
  );
</script>

<section class="capture-preview" aria-label="Screenshot preview">
  <header class="head">
    <span class="title">Screenshot</span>
    {#if mode === "preview"}
      <span class="dims tnum">{width} × {height}</span>
    {/if}
  </header>

  {#if mode === "preview"}
    <div class="image">
      <img src={imageUrl} alt="Screenshot preview" />
    </div>
    <footer class="foot">
      <span class:error class="meta">{footnote}</span>
      <div class="actions">
        <button type="button" class="ghost" disabled={saving} onclick={onDiscard}>
          Discard
        </button>
        <button
          type="button"
          class="primary capture-save"
          disabled={saving || shelfFull}
          onclick={onSave}
        >
          {primaryLabel}
        </button>
      </div>
    </footer>
  {:else}
    <div class="discarded">
      <span class="discarded-title">Screenshot discarded</span>
      <span class="discarded-sub">This screenshot will be deleted in 5 seconds.</span>
    </div>
    <footer class="foot">
      <span class:error class="meta">{error || "You can still restore it."}</span>
      <div class="actions">
        <button
          type="button"
          class="primary capture-save"
          disabled={saving}
          onclick={onUndo}
        >
          Undo
        </button>
      </div>
    </footer>
  {/if}
</section>

<style>
  .capture-preview {
    width: 100%;
    height: 100%;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .head {
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .title {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-primary);
  }

  .dims {
    font-size: 11px;
    color: var(--ink-dim);
  }

  .image {
    flex: 1;
    min-height: 0;
    border: 1px solid var(--hairline);
    border-radius: 12px;
    background: var(--art-fallback);
    overflow: hidden;
  }

  .image img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: contain;
  }

  .discarded {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--hairline);
    border-radius: 12px;
    background: var(--art-fallback);
  }

  .discarded-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-primary);
  }

  .discarded-sub {
    font-size: 11px;
    color: var(--ink-dim);
  }

  .foot {
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-shrink: 0;
  }

  .meta {
    min-width: 0;
    font-size: 10px;
    color: var(--ink-faint);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .meta.error {
    color: var(--status-red);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  button {
    height: 28px;
    padding: 0 10px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
  }

  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  button:disabled {
    cursor: default;
    opacity: 0.45;
  }

  .ghost {
    border: 1px solid var(--hairline);
    background: transparent;
    color: var(--ink-dim);
  }

  .ghost:hover:not(:disabled) {
    background: var(--surface-hover);
    color: var(--ink-primary);
  }

  .primary {
    border: 1px solid transparent;
    background: var(--accent-fill);
    color: #fff;
  }

  .primary:hover:not(:disabled) {
    background: var(--accent);
  }
</style>
