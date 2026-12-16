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
    <span class="title tnum">
      Shelf <span class="sep">·</span> {itemLabel}
      <span class="cap">({formatBytes(stats.total_bytes)} / {formatBytes(stats.max_total_bytes)})</span>
    </span>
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
</section>

<style>
  .shelf-panel {
    width: 100%;
    height: 100%;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .shelf-panel.embedded {
    padding: 2px 0 0;
  }

  .head {
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
  }

  .title {
    font-size: 13px;
    font-weight: 600;
    color: #ffffff;
    white-space: nowrap;
  }

  .title .sep {
    color: #52525b;
    margin: 0 2px;
  }

  .title .cap {
    font-size: 11px;
    font-weight: 400;
    color: #71717a;
    margin-left: 4px;
  }

  .head-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .text-btn,
  .danger {
    height: 28px;
    border: 0;
    padding: 0 12px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease, color 150ms ease;
  }

  .text-btn {
    background: #27272a;
    color: #f4f4f5;
  }

  .text-btn:not(:disabled):hover {
    background: #323236;
  }

  .danger {
    background: rgba(239, 68, 68, 0.16);
    color: var(--status-red);
  }

  .danger:not(:disabled):hover {
    background: rgba(239, 68, 68, 0.24);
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
    font-size: 11px;
    color: var(--ink-dim);
    white-space: nowrap;
  }

  .icon-btn {
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: #27272a;
    color: #a1a1aa;
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .icon-btn:not(:disabled):hover {
    color: #ffffff;
    background: #323236;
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
    font-size: 11px;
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
    gap: 8px;
  }

  .rows::-webkit-scrollbar {
    display: none;
  }

  .row {
    min-height: 58px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-radius: 16px;
    background: #141417;
    border: 1px solid rgba(255, 255, 255, 0.06);
    flex-shrink: 0;
  }

  .row:hover {
    background: #19191d;
  }

  .thumb {
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.06);
    display: grid;
    place-items: center;
    color: rgba(255, 255, 255, 0.85);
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
    gap: 2px;
  }

  .name {
    font-size: 13.5px;
    font-weight: 600;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .meta {
    font-size: 11.5px;
    color: #8e8e93;
  }

  .export,
  .remove {
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: #27272a;
    color: #f4f4f5;
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease, color 150ms ease;
  }

  .export:active,
  .remove:active {
    transform: scale(0.94);
  }

  .export:not(:disabled):hover {
    background: #323236;
  }

  .remove:not(:disabled):hover {
    color: #fda4af;
    background: rgba(244, 63, 94, 0.2);
  }

  .empty {
    flex: 1;
    min-height: 140px;
    border-radius: 20px;
    border: 1px dashed rgba(255, 255, 255, 0.12);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    color: #71717a;
  }

  .empty-title {
    font-size: 13.5px;
    font-weight: 600;
    color: #d4d4d8;
  }

  .empty-sub {
    font-size: 11.5px;
  }
</style>
