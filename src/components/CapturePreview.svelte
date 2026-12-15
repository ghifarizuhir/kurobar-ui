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
  {#if mode === "preview"}
    <div class="shot">
      <img src={imageUrl} alt="Screenshot preview" />
      <div class="scrim" aria-hidden="true"></div>

      <div class="ov top">
        <span class="chip">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
          </svg>
          Screenshot
        </span>
        <span class="chip tnum">{width} × {height}</span>
      </div>

      <div class="ov bottom">
        <span class="chip meta tnum" class:error={Boolean(error) || shelfFull}>{footnote}</span>
        <div class="actions">
          <button type="button" class="btn glass" disabled={saving} onclick={onDiscard}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" />
            </svg>
            Discard
          </button>
          <button
            type="button"
            class="btn pri capture-save"
            disabled={saving || shelfFull}
            onclick={onSave}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  {:else}
    <div class="shot discarded-surface">
      <div class="discarded">
        <span class="discarded-title">Screenshot discarded</span>
        <span class="discarded-sub">This screenshot will be deleted in 5 seconds.</span>
      </div>
      <div class="ov bottom">
        <span class="chip meta" class:error={Boolean(error)}>
          {error || "You can still restore it."}
        </span>
        <div class="actions">
          <button
            type="button"
            class="btn pri capture-save"
            disabled={saving}
            onclick={onUndo}
          >
            Undo
          </button>
        </div>
      </div>
    </div>
  {/if}
</section>

<style>
  .capture-preview {
    width: 100%;
    height: 100%;
    padding: 8px;
  }

  .shot {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 24px;
    overflow: hidden;
    background: linear-gradient(160deg, #292929, #0b0b0b);
  }

  .shot img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      rgba(0, 0, 0, 0.55),
      transparent 34%,
      transparent 58%,
      rgba(0, 0, 0, 0.78)
    );
    pointer-events: none;
  }

  .ov {
    position: absolute;
    left: 14px;
    right: 14px;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .ov.top {
    top: 14px;
  }

  .ov.bottom {
    bottom: 12px;
  }

  .chip {
    height: 30px;
    padding: 0 12px;
    border-radius: 15px;
    background: rgba(0, 0, 0, 0.52);
    color: #f5f5f7;
    font-size: 13px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    white-space: nowrap;
  }

  .chip.meta {
    max-width: 190px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .chip.meta.error {
    color: #fca5a5;
  }

  .chip svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex-shrink: 0;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .btn {
    height: 40px;
    padding: 0 18px;
    border: 0;
    border-radius: 20px;
    font-family: var(--font-sans);
    font-size: 14px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: background-color 140ms ease, opacity 140ms ease;
  }

  .btn svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex-shrink: 0;
  }

  .btn:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .btn:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }

  .glass {
    background: rgba(255, 255, 255, 0.18);
    color: #f5f5f7;
  }

  .glass:not(:disabled):hover {
    background: rgba(255, 255, 255, 0.26);
  }

  .pri {
    background: #ffffff;
    color: #000000;
  }

  .pri:not(:disabled):hover {
    background: #e4e4e7;
    color: #000000;
  }

  .discarded-surface {
    background: #0b0b0e;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .discarded {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding-bottom: 36px;
    text-align: center;
  }

  .discarded-title {
    font-size: 15px;
    font-weight: 600;
    color: #f5f5f7;
  }

  .discarded-sub {
    font-size: 12px;
    color: #a8a8b3;
  }
</style>
