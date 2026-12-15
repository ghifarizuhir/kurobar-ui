<script lang="ts">
  import type { DropValidation } from "../core/types";

  interface Props {
    fileCount: number;
    validation: DropValidation | null;
    error?: string;
    shelfCount?: number;
    maxItems?: number;
  }

  let {
    fileCount,
    validation,
    error = "",
    shelfCount = 0,
    maxItems = 10,
  }: Props = $props();

  const METER_SLOTS = 10;

  const rejection = $derived(
    error || (validation && !validation.ok ? validation.error ?? "These files can't be added." : "")
  );
  const over = $derived(fileCount > 0 && !rejection);
  const subtitle = $derived(
    fileCount === 0
      ? "Drop files to add them to the shelf"
      : `Release to add ${fileCount} ${fileCount === 1 ? "file" : "files"}`
  );
  const usedSlots = $derived(
    Math.min(METER_SLOTS, Math.round((Math.min(shelfCount, maxItems) / Math.max(1, maxItems)) * METER_SLOTS))
  );
  const incomingSlots = $derived(
    over
      ? Math.min(
          METER_SLOTS - usedSlots,
          Math.max(1, Math.round((fileCount / Math.max(1, maxItems)) * METER_SLOTS))
        )
      : 0
  );
  const previewCount = $derived(
    over ? Math.min(maxItems, shelfCount + fileCount) : Math.min(maxItems, shelfCount)
  );
</script>

<section
  class="drop-target"
  class:over
  class:invalid={Boolean(rejection)}
  aria-label="Shelf drop target"
>
  <div class="dz">
    <div class="stack" aria-hidden="true">
      <div class="f"><i></i><i></i><i></i></div>
      <div class="f"><i></i><i></i><i></i></div>
      <div class="f"><i></i><i></i><i></i></div>
      {#if fileCount > 0}
        <span class="badge tnum">{fileCount}</span>
      {/if}
    </div>

    <span class="title">Add to shelf</span>
    <span class="sub" class:reason={Boolean(rejection)}>{rejection || subtitle}</span>

    <div class="meter" aria-hidden="true">
      {#each Array.from({ length: METER_SLOTS }, (_, i) => i) as idx (idx)}
        <i
          class:used={idx < usedSlots}
          class:incoming={over && idx >= usedSlots && idx < usedSlots + incomingSlots}
        ></i>
      {/each}
    </div>

    <span class="limits tnum">{previewCount} of {maxItems} · 1 GB max</span>
  </div>
</section>

<style>
  .drop-target {
    width: 100%;
    height: 100%;
    padding: 8px;
  }

  .dz {
    width: 100%;
    height: 100%;
    border-radius: 24px;
    background: #0b0b0e;
    border: 1.5px dashed #3f3f46;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    transition: background-color 180ms ease, border-color 180ms ease;
  }

  .drop-target.over .dz {
    background: #171717;
    border-color: #ffffff;
  }

  .drop-target.invalid .dz {
    background: #202020;
    border-color: #a1a1aa;
  }

  .stack {
    position: relative;
    width: 96px;
    height: 60px;
    margin-bottom: 10px;
  }

  .f {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: 42px;
    height: 52px;
    margin-left: -21px;
    border-radius: 10px;
    background: #1b1b20;
    border: 1.5px solid #3a3a42;
    transform-origin: 50% 100%;
    padding: 10px 7px;
    display: grid;
    gap: 5px;
    align-content: start;
    transition: transform 240ms cubic-bezier(0.3, 1.3, 0.4, 1), border-color 180ms ease;
  }

  .f i {
    height: 3px;
    border-radius: 2px;
    background: #4a4a54;
    display: block;
  }

  .f i:last-child {
    width: 60%;
  }

  .f:nth-child(1) {
    transform: rotate(-9deg) translateX(-14px);
  }

  .f:nth-child(2) {
    transform: rotate(9deg) translateX(14px);
  }

  .f:nth-child(3) {
    background: #232329;
    z-index: 2;
  }

  .drop-target.over .f {
    border-color: #ffffff;
  }

  .drop-target.over .f:nth-child(1) {
    transform: rotate(-16deg) translateX(-24px) translateY(-3px);
  }

  .drop-target.over .f:nth-child(2) {
    transform: rotate(16deg) translateX(24px) translateY(-3px);
  }

  .drop-target.over .f:nth-child(3) {
    transform: translateY(-6px);
  }

  .badge {
    position: absolute;
    top: -6px;
    right: 6px;
    z-index: 3;
    min-width: 24px;
    height: 24px;
    padding: 0 6px;
    border-radius: 12px;
    background: #ffffff;
    color: #000000;
    font-size: 13px;
    font-weight: 600;
    display: inline-grid;
    place-items: center;
  }

  .drop-target.invalid .badge {
    background: #a1a1aa;
  }

  .title {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: #f5f5f7;
    line-height: 1.2;
  }

  .sub {
    margin-top: 2px;
    max-width: 340px;
    font-size: 12px;
    color: #a8a8b3;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sub.reason {
    color: #fca5a5;
  }

  .meter {
    display: flex;
    gap: 5px;
    margin-top: 12px;
  }

  .meter i {
    width: 20px;
    height: 5px;
    border-radius: 3px;
    background: #2c2c31;
    display: block;
    transition: background-color 180ms ease;
  }

  .meter i.used {
    background: #8a8a96;
  }

  .meter i.incoming {
    background: #ffffff;
  }

  .limits {
    margin-top: 7px;
    font-size: 12px;
    color: #a8a8b3;
  }
</style>
