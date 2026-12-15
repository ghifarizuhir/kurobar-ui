<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import {
    physicalRect,
    type PhysicalRect,
    type SelectionRect
  } from "../core/selection";

  interface Props {
    imageUrl: string;
    imageWidth: number;
    imageHeight: number;
    onFinish: (rect: PhysicalRect) => void;
    onCancel: () => void;
  }

  let { imageUrl, imageWidth, imageHeight, onFinish, onCancel }: Props = $props();

  let root = $state<HTMLElement | null>(null);
  let selection = $state<SelectionRect | null>(null);
  let dragging = $state(false);
  let activePointer: number | null = null;
  let start = { x: 0, y: 0 };
  let viewport = $state({ width: 0, height: 0 });

  const measured = $derived(
    selection ? physicalRect(selection, viewport, { width: imageWidth, height: imageHeight }) : null
  );

  function measure() {
    const rect = root?.getBoundingClientRect();
    if (!rect) return;
    viewport = { width: rect.width, height: rect.height };
  }

  function point(event: MouseEvent) {
    const rect = root?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.min(Math.max(event.clientX - rect.left, 0), rect.width),
      y: Math.min(Math.max(event.clientY - rect.top, 0), rect.height)
    };
  }

  function releasePointer(id: number | null) {
    if (!root || id === null || typeof root.releasePointerCapture !== "function") return;
    try {
      if (
        typeof root.hasPointerCapture !== "function" ||
        root.hasPointerCapture(id)
      ) {
        root.releasePointerCapture(id);
      }
    } catch {
      // Capture may already have been released by the browser.
    }
  }

  function cancelDrag() {
    releasePointer(activePointer);
    activePointer = null;
    dragging = false;
    selection = null;
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    const id = event.pointerId ?? 0;
    activePointer = id;
    if (root && typeof root.setPointerCapture === "function") {
      try {
        root.setPointerCapture(id);
      } catch {
        // Window-level events still track the drag if capture is unavailable.
      }
    }
    const p = point(event);
    start = p;
    selection = { x: p.x, y: p.y, width: 0, height: 0 };
    dragging = true;
  }

  function onPointerMove(event: PointerEvent) {
    if (!dragging) return;
    if (
      activePointer !== null &&
      event.pointerId !== undefined &&
      event.pointerId !== activePointer
    ) {
      return;
    }
    const p = point(event);
    selection = {
      x: Math.min(start.x, p.x),
      y: Math.min(start.y, p.y),
      width: Math.abs(p.x - start.x),
      height: Math.abs(p.y - start.y)
    };
  }

  function onPointerUp(event: PointerEvent) {
    if (!dragging) return;
    if (
      activePointer !== null &&
      event.pointerId !== undefined &&
      event.pointerId !== activePointer
    ) {
      return;
    }
    dragging = false;
    const id = activePointer;
    activePointer = null;
    releasePointer(id);
    if (!selection) return;
    const rect = physicalRect(selection, viewport, {
      width: imageWidth,
      height: imageHeight
    });
    if (rect) {
      onFinish(rect);
    } else {
      selection = null;
    }
  }

  function onPointerCancel() {
    if (dragging) cancelDrag();
  }

  function onLostPointerCapture() {
    if (dragging) cancelDrag();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  }

  function onContextMenu(event: MouseEvent) {
    event.preventDefault();
    onCancel();
  }

  onMount(() => {
    measure();
    root?.focus();
    window.addEventListener("resize", measure);
    window.addEventListener("blur", cancelDrag);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("blur", cancelDrag);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
    };
  });

  onDestroy(() => {
    cancelDrag();
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="capture-overlay"
  role="application"
  aria-label="Screenshot region selection"
  tabindex="-1"
  bind:this={root}
  onpointerdown={onPointerDown}
  onlostpointercapture={onLostPointerCapture}
  onkeydown={onKeyDown}
  oncontextmenu={onContextMenu}
>
  <img src={imageUrl} alt="" draggable="false" />
  <div class="dim" class:hidden={Boolean(selection)}></div>

  {#if selection}
    <div
      class="selection"
      class:dragging
      style:left={`${selection.x}px`}
      style:top={`${selection.y}px`}
      style:width={`${selection.width}px`}
      style:height={`${selection.height}px`}
    >
      <span class="handle nw"></span>
      <span class="handle ne"></span>
      <span class="handle sw"></span>
      <span class="handle se"></span>
      {#if measured}
        <span class="dims tnum">{measured.width} × {measured.height}</span>
      {/if}
    </div>
  {/if}

  <div class="hint">Drag to select · Esc to cancel</div>
</div>

<style>
  .capture-overlay {
    position: fixed;
    inset: 0;
    overflow: hidden;
    background: #000;
    cursor: crosshair;
    user-select: none;
    outline: none;
  }

  .capture-overlay > img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: fill;
    pointer-events: none;
    animation: overlay-in 120ms ease-out both;
  }

  .dim {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    pointer-events: none;
  }

  .dim.hidden {
    display: none;
  }

  .selection {
    position: absolute;
    border: 1px solid var(--accent);
    box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.45);
    box-sizing: border-box;
  }

  .selection.dragging {
    border-style: dashed;
  }

  .handle {
    position: absolute;
    width: 6px;
    height: 6px;
    border-radius: 1px;
    background: var(--accent);
  }

  .handle.nw {
    left: -3px;
    top: -3px;
  }

  .handle.ne {
    right: -3px;
    top: -3px;
  }

  .handle.sw {
    left: -3px;
    bottom: -3px;
  }

  .handle.se {
    right: -3px;
    bottom: -3px;
  }

  .dims {
    position: absolute;
    left: 0;
    bottom: calc(100% + 7px);
    padding: 2px 6px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.72);
    color: #fff;
    font-size: 11px;
    line-height: 1.4;
    white-space: nowrap;
  }

  .hint {
    position: absolute;
    top: 18px;
    left: 50%;
    transform: translateX(-50%);
    padding: 5px 10px;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.62);
    color: rgba(255, 255, 255, 0.82);
    font-size: 11px;
    line-height: 1.4;
    pointer-events: none;
    white-space: nowrap;
    animation: hint-in 160ms ease-out both;
  }

  @keyframes overlay-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes hint-in {
    from {
      opacity: 0;
      transform: translate(-50%, -4px);
    }
    to {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .capture-overlay > img,
    .hint {
      animation: none;
    }
  }
</style>
