<script lang="ts">
  interface Props {
    value: number;
    max?: number;
    readonly?: boolean;
    label?: string;
    onChange?: (val: number) => void;
    onDraggingChange?: (dragging: boolean) => void;
  }

  let {
    value,
    max = 100,
    readonly = false,
    label = "Slider",
    onChange,
    onDraggingChange,
  }: Props = $props();

  let trackEl = $state<HTMLDivElement | null>(null);
  let dragging = $state(false);
  let hovered = $state(false);

  let pct = $derived(
    max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  );

  function updateFromClientX(clientX: number) {
    if (readonly || !trackEl || !onChange) return;
    const rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onChange(Math.round(ratio * max));
  }

  function handlePointerDown(e: PointerEvent) {
    if (readonly || !trackEl) return;
    dragging = true;
    onDraggingChange?.(true);
    trackEl.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent) {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp(e: PointerEvent) {
    if (!dragging || !trackEl) return;
    dragging = false;
    onDraggingChange?.(false);
    if (trackEl.hasPointerCapture(e.pointerId)) {
      trackEl.releasePointerCapture(e.pointerId);
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (readonly || !onChange) return;
    const step = Math.max(1, Math.round(max / 100));
    const jump = Math.max(step, Math.round(max / 10));
    let next: number;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = Math.min(max, value + (e.shiftKey ? jump : step));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = Math.max(0, value - (e.shiftKey ? jump : step));
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = max;
    } else {
      return;
    }
    e.preventDefault();
    onChange(next);
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={trackEl}
  class="mini-slider"
  class:readonly
  class:active={!readonly && (hovered || dragging)}
  role={readonly ? undefined : "slider"}
  aria-label={readonly ? undefined : label}
  aria-valuenow={readonly ? undefined : value}
  aria-valuemin={readonly ? undefined : 0}
  aria-valuemax={readonly ? undefined : max}
  aria-orientation={readonly ? undefined : "horizontal"}
  aria-disabled={readonly ? "true" : undefined}
  tabindex={readonly ? undefined : 0}
  onmouseenter={() => (hovered = true)}
  onmouseleave={() => (hovered = false)}
  onpointerdown={handlePointerDown}
  onpointermove={handlePointerMove}
  onpointerup={handlePointerUp}
  onpointercancel={handlePointerUp}
  onkeydown={handleKeyDown}
>
  <div class="track">
    <div class="fill" style:width={`${pct}%`}></div>
  </div>
</div>

<style>
  .mini-slider {
    width: 100%;
    height: 16px;
    display: flex;
    align-items: center;
    cursor: pointer;
    touch-action: none;
  }

  .mini-slider.readonly {
    cursor: default;
  }

  .track {
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: var(--slider-track);
    overflow: hidden;
    transition: height 120ms ease, border-radius 120ms ease;
  }

  .mini-slider.active .track {
    height: 7px;
    border-radius: 3.5px;
  }

  .fill {
    height: 100%;
    background: var(--ink-primary);
    border-radius: inherit;
    transition: width 80ms linear;
  }
</style>
