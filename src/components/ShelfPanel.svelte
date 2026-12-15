<script lang="ts">
  import { categoryForMime, formatBytes, relativeAge } from "../core/format";
  import type { ShelfRow, ShelfStatsView } from "../core/types";
  import Icon from "./Icon.svelte";

  interface Props {
    items: ShelfRow[];
    stats: ShelfStatsView;
    error?: string;
    status?: string;
    exportingUuid?: string | null;
    onExport: (uuid: string) => void;
    onRemove: (uuid: string) => void;
    onClear: () => void;
    onClose?: () => void;
  }

  let {
    items,
    stats,
    error = "",
    status = "",
    exportingUuid = null,
    onExport,
    onRemove,
    onClear,
    onClose,
  }: Props = $props();
  let confirming = $state(false);

  const itemLabel = $derived(`${stats.count} ${stats.count === 1 ? "item" : "items"}`);
  const busy = $derived(exportingUuid !== null);

  function confirmClear() {
    confirming = false;
    onClear();
  }
</script>

<section class="shelf-panel" class:embedded={!onClose} aria-label="Shelf">
  <header class="head">
    <span class="title">Shelf · {itemLabel}</span>
    <div class="head-actions">
      {#if confirming}
        <span class="confirm-label">Clear shelf?</span>
        <button type="button" class="danger" disabled={busy} onclick={confirmClear}>
          Clear shelf
        </button>
        <button type="button" class="text-btn" disabled={busy} onclick={() => (confirming = false)}>
          Cancel
        </button>
      {:else}
        <button type="button" class="text-btn" disabled={busy} onclick={() => (confirming = true)}>
          Clear shelf
        </button>
      {/if}
      {#if onClose}
        <button
          type="button"
          class="icon-btn"
          aria-label="Close shelf"
          disabled={busy}
          onclick={onClose}
        >
          <Icon name="close" size={13} />
        </button>
      {/if}
    </div>
  </header>

  {#if error}
    <p class="error">{error}</p>
  {:else if status}
    <p class="status">{status}</p>
  {/if}

  <div class="rows">
    {#if items.length === 0}
      <div class="empty">
        <span class="empty-title">Shelf is empty</span>
        <span class="empty-sub">Drag files to the notch to add them.</span>
      </div>
    {:else}
      {#each items as item (item.uuid)}
        <div class="row">
          <div class="thumb">
            {#if item.thumb_url}
              <img src={item.thumb_url} alt="" />
            {:else}
              <Icon name={categoryForMime(item.mime) === "image" ? "image" : "file"} size={16} />
            {/if}
          </div>
          <div class="texts">
            <span class="name" title={item.display_name}>{item.display_name}</span>
            <span class="meta tnum">
              {formatBytes(item.size_bytes)} · {relativeAge(item.created_at)}
            </span>
          </div>
          <button
            type="button"
            class="export"
            aria-label={`Save a copy of ${item.display_name}`}
            title="Save a copy…"
            disabled={busy}
            onclick={() => onExport(item.uuid)}
          >
            <Icon name="export" size={13} />
          </button>
          <button
            type="button"
            class="remove"
            aria-label={`Remove ${item.display_name}`}
            disabled={busy}
            onclick={() => onRemove(item.uuid)}
          >
            <Icon name="close" size={12} />
          </button>
        </div>
      {/each}
    {/if}
  </div>

  <footer class="foot tnum">
    {itemLabel} · {formatBytes(stats.total_bytes)} of {formatBytes(stats.max_total_bytes)}
  </footer>
</section>

<style>
  .shelf-panel {
    width: 100%;
    height: 100%;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .shelf-panel.embedded {
    padding: 6px 0 0;
  }

  .head {
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
  }

  .title {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-primary);
    white-space: nowrap;
  }

  .head-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .text-btn,
  .danger {
    border: 0;
    background: transparent;
    font-size: 10px;
    font-weight: 600;
    cursor: pointer;
    padding: 3px 4px;
    border-radius: 5px;
  }

  .text-btn {
    color: var(--ink-dim);
  }

  .text-btn:not(:disabled):hover {
    color: var(--ink-primary);
    background: var(--surface-hover);
  }

  .danger {
    color: var(--status-red);
  }

  .danger:not(:disabled):hover {
    background: rgba(255, 90, 90, 0.12);
  }

  .text-btn:disabled,
  .danger:disabled,
  .icon-btn:disabled,
  .export:disabled,
  .remove:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .confirm-label {
    font-size: 10px;
    color: var(--ink-dim);
    white-space: nowrap;
  }

  .icon-btn {
    width: 22px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--ink-dim);
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .icon-btn:not(:disabled):hover {
    color: var(--ink-primary);
    background: var(--surface-hover);
  }

  .text-btn:focus-visible,
  .danger:focus-visible,
  .icon-btn:focus-visible,
  .export:focus-visible,
  .remove:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  .error,
  .status {
    margin: 0;
    font-size: 10px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex-shrink: 0;
  }

  .error {
    color: var(--status-red);
  }

  .status {
    color: var(--ink-dim);
  }

  .rows {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .rows::-webkit-scrollbar {
    display: none;
  }

  .row {
    height: 44px;
    padding: 0 4px 0 2px;
    display: flex;
    align-items: center;
    gap: 8px;
    border-radius: 8px;
    flex-shrink: 0;
  }

  .row:hover {
    background: var(--surface-hover);
  }

  .thumb {
    width: 32px;
    height: 24px;
    border-radius: 4px;
    background: var(--art-fallback);
    display: grid;
    place-items: center;
    color: var(--ink-dim);
    overflow: hidden;
    flex-shrink: 0;
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .texts {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .name {
    font-size: 12px;
    color: var(--ink-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .meta {
    font-size: 10px;
    color: var(--ink-faint);
  }

  .export,
  .remove {
    width: 24px;
    height: 24px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--ink-faint);
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .export:not(:disabled):hover {
    color: var(--ink-primary);
    background: var(--surface-hover);
  }

  .remove:not(:disabled):hover {
    color: var(--status-red);
    background: rgba(255, 90, 90, 0.12);
  }

  .empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: var(--ink-dim);
  }

  .empty-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-primary);
  }

  .empty-sub {
    font-size: 10px;
  }

  .foot {
    font-size: 10px;
    color: var(--ink-faint);
    flex-shrink: 0;
  }
</style>
