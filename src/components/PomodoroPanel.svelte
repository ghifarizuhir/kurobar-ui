<script lang="ts">
  import type { PomodoroAction, PomodoroState } from "../core/pomodoro";

  interface Props {
    pomodoro: PomodoroState;
    onAction?: (action: PomodoroAction) => void;
  }

  let { pomodoro, onAction }: Props = $props();

  const isRunning = $derived(pomodoro.status === "running");
  const isReady = $derived(pomodoro.status === "ready");
  const phaseLabel = $derived(
    pomodoro.phase === "focus"
      ? isRunning
        ? "FOCUS"
        : pomodoro.status === "paused"
          ? "PAUSED"
          : "READY"
      : pomodoro.phase === "short_break"
        ? "SHORT BREAK"
        : "LONG BREAK"
  );

  function clampPercent(value: number): number {
    return Math.max(0, Math.min(100, value));
  }
</script>

<div class="pomo-panel">
  <div class="pomo-head">
    <span class="pomo-title">Pomodoro</span>
    <span class="pomo-meta tnum">
      {#if isReady && pomodoro.phase === "focus"}
        {pomodoro.sessions_before_long} × {pomodoro.focus_mins}m · {pomodoro.short_break_mins}m breaks
      {:else}
        Session {pomodoro.session} of {pomodoro.sessions_before_long}
      {/if}
    </span>
  </div>

  <div class="pomo-body">
    <div class="pomo-left">
      <div class="pomo-phase" class:active={isRunning} class:break={pomodoro.phase !== "focus"}>
        <span class="pomo-dot"></span>
        <span>{phaseLabel} · {pomodoro.task_label}</span>
      </div>
      <div class="pomo-time tnum">{pomodoro.formatted}</div>
      {#if isReady && pomodoro.phase === "focus"}
        <div class="pomo-presets" role="group" aria-label="Focus duration presets">
          {#each [15, 25, 45, 60] as mins (mins)}
            <button
              type="button"
              class="pomo-preset tnum"
              class:selected={pomodoro.focus_mins === mins}
              onclick={() => onAction?.({ type: "set_preset", minutes: mins })}
            >
              {mins}m
            </button>
          {/each}
        </div>
      {:else}
        <div class="pomo-progress-track">
          <div
            class="pomo-progress-fill"
            style:width={`${Math.round(clampPercent(pomodoro.progress * 100))}%`}
          ></div>
        </div>
      {/if}
    </div>

    <div class="pomo-controls">
      {#if !isReady || pomodoro.phase !== "focus"}
        <button
          type="button"
          class="pomo-sec-btn"
          aria-label="Reset timer"
          onclick={() => onAction?.({ type: "reset" })}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>
      {/if}
      <button
        type="button"
        class="pomo-main-btn"
        aria-label={isRunning ? "Pause timer" : "Start timer"}
        onclick={() => onAction?.({ type: "toggle" })}
      >
        {#if isRunning}
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.5v15l12.5-7.5z" />
          </svg>
        {/if}
      </button>
      {#if !isReady || pomodoro.phase !== "focus"}
        <button
          type="button"
          class="pomo-sec-btn"
          aria-label="Skip phase"
          onclick={() => onAction?.({ type: "skip" })}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </button>
      {/if}
    </div>
  </div>
</div>

<style>
  .pomo-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    padding: 4px 2px;
  }

  .pomo-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    line-height: 1.2;
    color: #a8a8b3;
  }

  .pomo-title {
    font-weight: 600;
    color: #e4e4e7;
  }

  .pomo-body {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 6px 0;
  }

  .pomo-left {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .pomo-phase {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #a8a8b3;
  }

  .pomo-phase.active {
    color: #ffb454;
  }

  .pomo-phase.break {
    color: #34d399;
  }

  .pomo-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    flex-shrink: 0;
  }

  .pomo-time {
    font-size: 44px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.06;
    color: #f4f4f6;
  }

  .pomo-presets {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
  }

  .pomo-preset {
    border: 0;
    border-radius: 999px;
    padding: 3px 10px;
    font-size: 11px;
    font-weight: 600;
    background: #18181b;
    color: #a8a8b3;
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }

  .pomo-preset:hover {
    color: #f4f4f6;
    background: #27272a;
  }

  .pomo-preset.selected {
    background: #f4f4f6;
    color: #000000;
  }

  .pomo-progress-track {
    width: 240px;
    height: 3px;
    border-radius: 2px;
    background: #27272a;
    overflow: hidden;
    margin-top: 4px;
  }

  .pomo-progress-fill {
    height: 100%;
    border-radius: 2px;
    background: #f4f4f6;
    transition: width 300ms linear;
  }

  .pomo-controls {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .pomo-main-btn {
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 50%;
    background: #f4f4f6;
    color: #000000;
    display: grid;
    place-items: center;
    cursor: pointer;
    transition: transform 100ms ease, opacity 120ms ease;
  }

  .pomo-main-btn:hover {
    opacity: 0.92;
  }

  .pomo-main-btn:active {
    transform: scale(0.95);
  }

  .pomo-main-btn svg {
    width: 18px;
    height: 18px;
  }

  .pomo-sec-btn {
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 50%;
    background: #18181b;
    color: #a8a8b3;
    display: grid;
    place-items: center;
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }

  .pomo-sec-btn:hover {
    background: #27272a;
    color: #f4f4f6;
  }

  .pomo-sec-btn svg {
    width: 15px;
    height: 15px;
  }
</style>
