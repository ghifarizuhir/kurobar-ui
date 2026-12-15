<script lang="ts">
  import type { DropValidation } from "../core/types";
  import Icon from "./Icon.svelte";

  interface Props {
    fileCount: number;
    validation: DropValidation | null;
    error?: string;
  }

  let { fileCount, validation, error = "" }: Props = $props();

  const rejection = $derived(
    error || (validation && !validation.ok ? validation.error ?? "These files can't be added." : "")
  );
  const subtitle = $derived(
    fileCount === 0
      ? "Drop files to add them to the shelf"
      : `Release to add ${fileCount} ${fileCount === 1 ? "file" : "files"}`
  );
</script>

<section class="drop-target" class:invalid={Boolean(rejection)} aria-label="Shelf drop target">
  <div class="inner">
    <span class="glyph"><Icon name="shelf" size={24} /></span>
    <span class="title">Add to shelf</span>
    <span class="sub">{subtitle}</span>
    {#if rejection}
      <span class="reason">{rejection}</span>
    {/if}
    <span class="limits">Up to 10 files · 1 GB total</span>
  </div>
</section>

<style>
  .drop-target {
    width: 100%;
    height: 100%;
    padding: 12px;
  }

  .inner {
    width: 100%;
    height: 100%;
    border: 1.5px dashed var(--hairline);
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: rgba(255, 255, 255, 0.015);
  }

  .drop-target.invalid .inner {
    border-color: var(--status-red);
  }

  .glyph {
    color: var(--ink-dim);
    margin-bottom: 2px;
  }

  .title {
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-primary);
  }

  .sub {
    font-size: 11px;
    color: var(--ink-dim);
  }

  .reason {
    max-width: 320px;
    font-size: 10px;
    color: var(--status-red);
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .limits {
    margin-top: 6px;
    font-size: 10px;
    color: var(--ink-faint);
  }
</style>
