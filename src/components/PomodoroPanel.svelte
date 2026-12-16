<script lang="ts">
  import type { PomodoroAction, PomodoroState } from "../core/pomodoro";

  interface Props {
    pomodoro: PomodoroState;
    onAction?: (action: PomodoroAction) => void;
  }

  let { pomodoro, onAction }: Props = $props();

  const isRunning = $derived(pomodoro.status === "running");
  const isReady = $derived(pomodoro.status === "ready");
  const isBreak = $derived(pomodoro.phase !== "focus");
  const phaseLabel = $derived(
    pomodoro.phase === "focus"
      ? isRunning
        ? "FOCUS"
        : pomodoro.status === "paused"
          ? "PAUSED"
          : "READY"
      : pomodoro.phase === "short_break"
        ? pomodoro.status === "paused"
          ? "PAUSED"
          : "BREAK"
        : pomodoro.status === "paused"
          ? "PAUSED"
          : "LONG BREAK"
  );
  const contextLabel = $derived(
    isBreak ? "Recharge" : pomodoro.task_label
  );

  function clampPercent(value: number): number {
    return Math.max(0, Math.min(100, value));
  }

  const progressWidth = $derived(
    isReady && pomodoro.phase === "focus"
      ? 0
      : Math.max(4, Math.round(clampPercent(pomodoro.progress * 100)))
  );
</script>

<div class="pomo-panel">
  <div class="pomo-top">
    <div class="pomo-status-group">
      <div class="pomo-phase" class:active={!isReady && !isBreak} class:break={isBreak}>
        <span class="pomo-dot" class:pulsing={isRunning}></span>
        <span>{phaseLabel} · {contextLabel}</span>
      </div>
      <div
        class="pomo-cycles"
        title={`Session ${pomodoro.session} of ${pomodoro.sessions_before_long}`}
        aria-label={`Session ${pomodoro.session} of ${pomodoro.sessions_before_long}`}
      >
        {#each Array.from({ length: pomodoro.sessions_before_long }, (_, i) => i + 1) as step (step)}
          <span
            class="pomo-cycle-pill"
            class:completed={step < pomodoro.session}
            class:current={step === pomodoro.session}
            class:active-focus={step === pomodoro.session && !isReady && !isBreak}
            class:active-break={step === pomodoro.session && isBreak}
          ></span>
        {/each}
      </div>
    </div>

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
      <div class="pomo-summary tnum">
        {pomodoro.sessions_before_long} × {pomodoro.focus_mins}m <span class="sep">·</span> {pomodoro.short_break_mins}m break
      </div>
    {/if}
  </div>

  <div class="pomo-center">
    <div class="pomo-time tnum">{pomodoro.formatted}</div>
    <div class="pomo-progress-track">
      <div
        class="pomo-progress-fill"
        class:break={isBreak}
        style:width={`${progressWidth}%`}
      ></div>
    </div>
  </div>

  <div class="pomo-actions">
    {#if isReady && pomodoro.phase === "focus"}
      <button
        type="button"
        class="pomo-pill secondary"
        aria-label="Skip phase"
        onclick={() => onAction?.({ type: "skip" })}
      >
        <svg class="coffee-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
          <line x1="6" x2="6" y1="2" y2="4" />
          <line x1="10" x2="10" y1="2" y2="4" />
          <line x1="14" x2="14" y1="2" y2="4" />
        </svg>
        <span>Coffee Break</span>
      </button>
      <button
        type="button"
        class="pomo-pill primary"
        aria-label="Start timer"
        onclick={() => onAction?.({ type: "toggle" })}
      >
        <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        <span>Start Focus</span>
      </button>
    {:else}
      <button
        type="button"
        class="pomo-pill secondary"
        aria-label="Reset timer"
        onclick={() => onAction?.({ type: "reset" })}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
        <span>Reset</span>
      </button>
      <button
        type="button"
        class="pomo-pill primary"
        aria-label={isRunning ? "Pause timer" : "Start timer"}
        onclick={() => onAction?.({ type: "toggle" })}
      >
        {#if isRunning}
          <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
          <span>Pause</span>
        {:else}
          <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
          <span>{isBreak ? "Start Break" : "Resume"}</span>
        {/if}
      </button>
      <button
        type="button"
        class="pomo-circle-btn"
        aria-label="Skip phase"
        onclick={() => onAction?.({ type: "skip" })}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="5 4 15 12 5 20 5 4" />
          <line x1="19" y1="5" x2="19" y2="19" />
        </svg>
      </button>
    {/if}
  </div>
</div>

<style>
  .pomo-panel {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-top: 2px;
  }

  .pomo-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .pomo-status-group {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .pomo-phase {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #a1a1aa;
    white-space: nowrap;
  }

  .pomo-phase.active {
    color: #f59e0b;
  }

  .pomo-phase.break {
    color: #10b981;
  }

  .pomo-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    flex-shrink: 0;
  }

  .pomo-dot.pulsing {
    animation: pomo-pulse 1.6s ease-in-out infinite;
  }

  @keyframes pomo-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  .pomo-cycles {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .pomo-cycle-pill {
    width: 14px;
    height: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.15);
    transition: background-color 150ms ease;
  }

  .pomo-cycle-pill.completed {
    background: #ffffff;
  }

  .pomo-cycle-pill.current {
    background: rgba(255, 255, 255, 0.75);
  }

  .pomo-cycle-pill.active-focus {
    background: #f59e0b;
  }

  .pomo-cycle-pill.active-break {
    background: #10b981;
  }

  .pomo-presets {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .pomo-preset {
    height: 26px;
    border: 0;
    border-radius: 999px;
    padding: 0 10px;
    font-size: 11.5px;
    font-weight: 600;
    background: #1d1d20;
    color: #a1a1aa;
    cursor: pointer;
    transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease, color 150ms ease;
  }

  .pomo-preset:hover {
    background: #27272a;
    color: #ffffff;
  }

  .pomo-preset:active {
    transform: scale(0.95);
  }

  .pomo-preset.selected {
    background: #ffffff;
    color: #09090b;
  }

  .pomo-summary {
    font-size: 11.5px;
    font-weight: 500;
    color: #8e8e93;
    white-space: nowrap;
  }

  .pomo-summary .sep {
    color: #52525b;
    margin: 0 2px;
  }

  .pomo-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin: auto 0;
  }

  .pomo-time {
    font-size: 58px;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1;
    color: #ffffff;
    user-select: none;
  }

  .pomo-progress-track {
    width: 240px;
    height: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
    margin-top: 12px;
  }

  .pomo-progress-fill {
    height: 100%;
    border-radius: 999px;
    background: #ffffff;
    transition: width 400ms linear;
  }

  .pomo-progress-fill.break {
    background: #10b981;
  }

  .pomo-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  .pomo-pill {
    height: 42px;
    border: 0;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 13.5px;
    cursor: pointer;
    user-select: none;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease;
  }

  .pomo-pill:active,
  .pomo-circle-btn:active {
    transform: scale(0.96);
  }

  .pomo-pill.primary {
    padding: 0 24px;
    background: #ffffff;
    color: #09090b;
    font-weight: 700;
  }

  .pomo-pill.primary:hover {
    background: #f4f4f5;
  }

  .pomo-pill.secondary {
    padding: 0 16px;
    background: #27272a;
    color: #f4f4f5;
    font-weight: 600;
  }

  .pomo-pill.secondary:hover {
    background: #323236;
  }

  .pomo-pill svg {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
  }

  .pomo-pill svg.coffee-icon {
    color: #10b981;
  }

  .pomo-pill svg.play-icon {
    width: 14px;
    height: 14px;
  }

  .pomo-circle-btn {
    width: 42px;
    height: 42px;
    border: 0;
    border-radius: 999px;
    background: #27272a;
    color: #f4f4f5;
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease;
  }

  .pomo-circle-btn:hover {
    background: #323236;
  }

  .pomo-circle-btn svg {
    width: 16px;
    height: 16px;
  }
</style>
