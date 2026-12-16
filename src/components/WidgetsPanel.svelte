<script lang="ts">
  import { relativeAge } from "../core/format";
  import {
    clampWidgetIndex,
    dayOffsetLabel,
    formatTemperature,
    widgetLabel,
    type PomodoroAction,
    type PrayerTime,
    type WidgetCard,
    type WidgetId
  } from "../core/widgets";
  import Icon from "./Icon.svelte";

  interface Props {
    cards: WidgetCard[];
    onManage: () => void;
    onPomodoroAction?: (action: PomodoroAction) => void;
    onActiveCardChange?: (id: WidgetId | null) => void;
  }

  let { cards, onManage, onPomodoroAction, onActiveCardChange }: Props = $props();

  let index = $state(0);
  let currentIndex = $derived(clampWidgetIndex(index, cards.length));
  let activeCard = $derived(cards[currentIndex] ?? null);

  $effect(() => {
    onActiveCardChange?.(activeCard?.id ?? null);
  });

  function bucketLabel(bucket: string): string {
    const text = bucket.replaceAll("_", " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function step(delta: number) {
    if (cards.length <= 1) return;
    index = (currentIndex + delta + cards.length) % cards.length;
  }

  function move(delta: number) {
    index = clampWidgetIndex(currentIndex + delta, cards.length);
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
  }

  function clampPercent(value: number): number {
    return Math.min(100, Math.max(0, value));
  }

  function barColor(pct: number): string {
    if (pct >= 75) return "#fb7185";
    if (pct >= 50) return "#fbbf24";
    return "#34d399";
  }

  function formatCountdown(inMinutes: number): string {
    const minsTotal = Math.max(0, Math.round(inMinutes));
    const hrs = Math.floor(minsTotal / 60);
    const mins = minsTotal % 60;
    return `${hrs}:${String(mins).padStart(2, "0")}:00`;
  }

  function parseMinutes(hhmm: string): number | null {
    const [h, m] = hhmm.split(":").map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  }

  function prayerProgress(times: PrayerTime[], nextName: string, inMinutes: number): number {
    const nextIdx = times.findIndex((t) => t.name === nextName);
    let interval = 360;
    if (nextIdx >= 0 && times.length > 1) {
      const prevIdx = (nextIdx - 1 + times.length) % times.length;
      const prevM = parseMinutes(times[prevIdx].time);
      const nextM = parseMinutes(times[nextIdx].time);
      if (prevM !== null && nextM !== null) {
        const diff = (nextM - prevM + 1440) % 1440;
        if (diff > 0) interval = diff;
      }
    }
    const elapsed = Math.max(0, interval - Math.max(0, inMinutes));
    return Math.min(100, Math.max(6, Math.round((elapsed / interval) * 100)));
  }

  function prayerChipState(
    times: PrayerTime[],
    chipIndex: number,
    nextName: string
  ): "done" | "next" | "upcoming" {
    const nextIdx = times.findIndex((t) => t.name === nextName);
    if (nextIdx < 0) return "upcoming";
    if (chipIndex < nextIdx) return "done";
    if (chipIndex === nextIdx) return "next";
    return "upcoming";
  }
  let footballIndex = $state(0);
  let stocksIndex = $state(0);

  function subCount(card: WidgetCard | null): number {
    if (!card) return 0;
    if (card.id === "football") return card.matches.length;
    if (card.id === "stocks") return card.quotes.length;
    return 0;
  }

  function handleWheel(event: WheelEvent) {
    const count = subCount(activeCard);
    if (count <= 1 || !activeCard) return;
    event.preventDefault();
    const dir = event.deltaY > 0 || event.deltaX > 0 ? 1 : -1;
    if (activeCard.id === "football") {
      footballIndex = (footballIndex + dir + count) % count;
    } else if (activeCard.id === "stocks") {
      stocksIndex = (stocksIndex + dir + count) % count;
    }
  }

  function sparklinePath(values: number[], w = 160, h = 32): string {
    if (values.length < 2) return "";
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    return values
      .map((v, i) => {
        const x = (i / (values.length - 1)) * w;
        const y = h - 2 - ((v - min) / span) * (h - 4);
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  }
</script>

<div
  class="widgets-panel"
  aria-label="Widgets"
  role="tablist"
  tabindex="0"
  onkeydown={handleKey}
  onwheel={handleWheel}
>
  {#if !activeCard}
    <div class="empty-state">
      <span class="empty-title">No widgets enabled</span>
      <span class="empty-sub">Pick which widgets appear here in Hub settings.</span>
      <button type="button" class="manage-btn" onclick={onManage}>Manage widgets</button>
    </div>
  {:else}
    <div class="main-row">
      {#if cards.length > 1}
        <button
          type="button"
          class="nav-btn"
          aria-label="Previous widget"
          onclick={() => step(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
      {/if}

      <div class="widget-stage">
        {#if activeCard.id !== "prayer"}
          <div class="view-title">{widgetLabel(activeCard.id)}</div>
        {/if}

        {#if activeCard.id === "prayer"}
          {#if activeCard.available && activeCard.next}
            {@const progress = prayerProgress(
              activeCard.times,
              activeCard.next.name,
              activeCard.next.in_minutes
            )}
            <div class="prayer-view">
              <div class="prayer-head">
                <span class="prayer-next">
                  Next prayer · <b>{activeCard.next.name}</b>
                </span>
                <span class="prayer-meta">
                  {[activeCard.date_label, activeCard.location_label].filter(Boolean).join(" · ")}
                </span>
              </div>

              <div class="prayer-hero">
                <span class="prayer-cd tnum">{formatCountdown(activeCard.next.in_minutes)}</span>
                <div class="prayer-at">
                  <span class="prayer-at-time tnum">{activeCard.next.time}</span>
                  <span class="prayer-at-label">Adhan</span>
                </div>
              </div>

              <div
                class="prayer-pg"
                role="progressbar"
                aria-label="Time elapsed toward next prayer"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div class="prayer-pg-fill" style:width={`${progress}%`}></div>
              </div>

              <div class="prayer-chips">
                {#each activeCard.times as time, chipIdx (time.name)}
                  {@const state = prayerChipState(activeCard.times, chipIdx, activeCard.next.name)}
                  <div
                    class="prayer-chip"
                    class:done={state === "done"}
                    class:nx={state === "next"}
                  >
                    <span class="chip-name">{time.name}{state === "done" ? " ✓" : ""}</span>
                    <span class="chip-time tnum">{time.time}</span>
                  </div>
                {/each}
              </div>
            </div>
          {:else if !activeCard.location_label}
            <div class="message">Set location in Hub</div>
          {:else}
            <div class="message">Prayer times unavailable here</div>
          {/if}
        {:else if activeCard.id === "weather"}
          {#if activeCard.available && activeCard.bucket}
            <div class="weather-main">
              <span class="temp tnum">
                {activeCard.temperature_c !== null ? formatTemperature(activeCard.temperature_c) : "--"}
              </span>
              <span class="weather-icon">
                <Icon name={activeCard.icon ?? "cloud"} size={32} />
              </span>
              <div class="weather-text">
                <span class="wx-title">{bucketLabel(activeCard.bucket)}</span>
                {#if activeCard.high_c !== null && activeCard.low_c !== null}
                  <span class="wx-sub tnum">
                    High {formatTemperature(activeCard.high_c)} · Low {formatTemperature(activeCard.low_c)}
                  </span>
                {/if}
              </div>
            </div>
            <div class="meta-row">
              {#if activeCard.precip_chance !== null}
                <span class="tnum">Rain {activeCard.precip_chance}%</span>
              {/if}
              {#if activeCard.location_label}
                <span>{activeCard.location_label}</span>
              {/if}
              {#if activeCard.stale}
                <span class="warn">
                  Updated {activeCard.updated_at !== null ? relativeAge(activeCard.updated_at) : "stale"}
                </span>
              {/if}
            </div>
          {:else if !activeCard.location_label}
            <div class="message">Set location in Hub</div>
          {:else}
            <div class="message">{activeCard.error ?? "Weather unavailable"}</div>
          {/if}
        {:else if activeCard.id === "football"}
          {#if activeCard.matches.length === 0}
            <div class="message">{activeCard.error ?? "No matches found"}</div>
          {:else}
            {@const idx = clampWidgetIndex(footballIndex, activeCard.matches.length)}
            {@const match = activeCard.matches[idx]}
            <div class="single-widget">
              <div class="single-head">
                <span class="league-status" class:live={match.status === "live"}>
                  {match.league_code}{match.status === "live" ? " · LIVE" : ""}
                </span>
                <span class="match-min tnum" class:live={match.status === "live"}>
                  {match.minute} · {idx + 1}/{activeCard.matches.length}
                </span>
              </div>
              <div class="score-row">
                <div class="team-side">
                  <span class="team-code">{match.home_code}</span>
                  <span class="team-name">{match.home_name}</span>
                </div>
                <span class="score-val tnum">
                  {#if match.home_score !== null && match.away_score !== null}
                    {match.home_score} - {match.away_score}
                  {:else}
                    vs
                  {/if}
                </span>
                <div class="team-side away">
                  <span class="team-name">{match.away_name}</span>
                  <span class="team-code">{match.away_code}</span>
                </div>
              </div>
              <div class="single-meta">{match.detail}</div>
            </div>
          {/if}
        {:else if activeCard.id === "stocks"}
          {#if activeCard.quotes.length === 0}
            <div class="message">{activeCard.error ?? "Add tickers in Hub"}</div>
          {:else}
            {@const idx = clampWidgetIndex(stocksIndex, activeCard.quotes.length)}
            {@const q = activeCard.quotes[idx]}
            {@const up = q.change >= 0}
            <div class="single-widget">
              <div class="single-head">
                <div class="stock-sym-group">
                  <span class="stock-sym">{q.symbol}</span>
                  <span class="stock-name">{q.name}</span>
                </div>
                <span class="stock-delta tnum" class:up class:down={!up}>
                  {up ? "+" : ""}{q.change_percent.toFixed(2)}% ({up ? "+" : ""}{q.change.toFixed(2)}) · {idx + 1}/{activeCard.quotes.length}
                </span>
              </div>
              <div class="stock-hero">
                <span class="stock-price tnum">
                  {q.currency === "USD" ? "$" : `${q.currency} `}{q.price.toFixed(2)}
                </span>
                {#if q.sparkline.length >= 2}
                  <svg class="stock-spark" width="160" height="32" viewBox="0 0 160 32" aria-hidden="true">
                    <path
                      d={sparklinePath(q.sparkline, 160, 32)}
                      fill="none"
                      stroke={up ? "#22c55e" : "#ef4444"}
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                {/if}
              </div>
              <div class="single-meta tnum">
                {q.exchange}
                {#if q.open !== null} · O {q.open.toFixed(2)}{/if}
                {#if q.high !== null} · H {q.high.toFixed(2)}{/if}
                {#if q.low !== null} · L {q.low.toFixed(2)}{/if}
              </div>
            </div>
          {/if}
        {:else if activeCard.id === "pomodoro"}
          {@const pomo = activeCard}
          {@const isRunning = pomo.status === "running"}
          {@const isReady = pomo.status === "ready"}
          {@const phaseLabel =
            pomo.phase === "focus"
              ? isRunning
                ? "FOCUS"
                : pomo.status === "paused"
                  ? "PAUSED"
                  : "READY"
              : pomo.phase === "short_break"
                ? "SHORT BREAK"
                : "LONG BREAK"}
          <div class="pomo-view">
            <div class="pomo-head">
              <span class="pomo-title">Pomodoro</span>
              <span class="pomo-meta tnum">
                {#if isReady && pomo.phase === "focus"}
                  {pomo.sessions_before_long} × {pomo.focus_mins}m · {pomo.short_break_mins}m breaks
                {:else}
                  Session {pomo.session} of {pomo.sessions_before_long}
                {/if}
              </span>
            </div>
            <div class="pomo-body">
              <div class="pomo-left">
                <div class="pomo-phase" class:active={isRunning} class:break={pomo.phase !== "focus"}>
                  <span class="pomo-dot"></span>
                  <span>{phaseLabel} · {pomo.task_label}</span>
                </div>
                <div class="pomo-time tnum">{pomo.formatted}</div>
                {#if isReady && pomo.phase === "focus"}
                  <div class="pomo-presets">
                    {#each [15, 25, 45, 60] as mins (mins)}
                      <button
                        type="button"
                        class="pomo-preset tnum"
                        class:selected={pomo.focus_mins === mins}
                        onclick={() => onPomodoroAction?.({ type: "set_preset", minutes: mins })}
                      >
                        {mins}m
                      </button>
                    {/each}
                  </div>
                {:else}
                  <div class="pomo-progress-track">
                    <div
                      class="pomo-progress-fill"
                      style:width={`${Math.round(clampPercent(pomo.progress * 100))}%`}
                    ></div>
                  </div>
                {/if}
              </div>
              <div class="pomo-controls">
                {#if !isReady || pomo.phase !== "focus"}
                  <button
                    type="button"
                    class="pomo-sec-btn"
                    aria-label="Reset timer"
                    onclick={() => onPomodoroAction?.({ type: "reset" })}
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
                  onclick={() => onPomodoroAction?.({ type: "toggle" })}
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
                {#if !isReady || pomo.phase !== "focus"}
                  <button
                    type="button"
                    class="pomo-sec-btn"
                    aria-label="Skip phase"
                    onclick={() => onPomodoroAction?.({ type: "skip" })}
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
        {:else if activeCard.id === "world_clock"}
          {#if activeCard.clocks.length === 0}
            <div class="message">Add a city in Hub</div>
          {:else}
            <div class="clock-list">
              {#each activeCard.clocks as clock (clock.label)}
                <div class="clock-row">
                  <div class="clock-left">
                    <span class="clock-label">{clock.label}</span>
                    {#if dayOffsetLabel(clock.day_offset)}
                      <span class="offset tnum">{dayOffsetLabel(clock.day_offset)}</span>
                    {/if}
                  </div>
                  <span class="clock-time tnum">{clock.time}</span>
                </div>
              {/each}
            </div>
          {/if}
        {:else if activeCard.id === "ai_usage"}
          {#if activeCard.tools.length === 0}
            <div class="message">No AI quotas or active sessions found.</div>
          {:else}
            <div class="ai-list">
              {#each activeCard.tools as tool (tool.id)}
                <div class="ai-row">
                  <span class="ai-name">{tool.name}</span>
                  <div
                    class="ai-bar-track"
                    role="progressbar"
                    aria-label={tool.name}
                    aria-valuenow={tool.used_percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      class="ai-bar-fill"
                      style:width={`${clampPercent(tool.used_percent)}%`}
                      style:background={barColor(tool.used_percent)}
                    ></div>
                  </div>
                  <div class="ai-val tnum">
                    <span class="ai-pct">{tool.used_percent}%</span>
                    <span class="ai-meta">{tool.reset_label}</span>
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        {:else if activeCard.id === "system"}
          <div class="meters">
            <div class="meter">
              <div class="meter-head">
                <span class="label">CPU</span>
                <span class="sys-val tnum">{activeCard.cpu_percent}%</span>
              </div>
              <div class="track">
                <div
                  class="fill"
                  style:width={`${clampPercent(activeCard.cpu_percent)}%`}
                  style:background={barColor(activeCard.cpu_percent)}
                ></div>
              </div>
            </div>
            <div class="meter">
              <div class="meter-head">
                <span class="label">Memory</span>
                <span class="sys-val tnum">
                  {(activeCard.memory_used_mb / 1024).toFixed(1)} of {(activeCard.memory_total_mb / 1024).toFixed(0)} GB · {activeCard.memory_percent}%
                </span>
              </div>
              <div class="track">
                <div
                  class="fill"
                  style:width={`${clampPercent(activeCard.memory_percent)}%`}
                  style:background={barColor(activeCard.memory_percent)}
                ></div>
              </div>
            </div>
          </div>
        {/if}
      </div>

      {#if cards.length > 1}
        <button
          type="button"
          class="nav-btn"
          aria-label="Next widget"
          onclick={() => step(1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      {/if}
    </div>

    {#if cards.length > 1}
      <div class="dots" aria-label="Widget pages">
        {#each cards as card, i (card.id)}
          <button
            type="button"
            class="dot"
            class:active={i === currentIndex}
            aria-label={`Show ${widgetLabel(card.id)}`}
            aria-pressed={i === currentIndex}
            onclick={() => (index = i)}
          >
            <span></span>
          </button>
        {/each}
      </div>
    {/if}
  {/if}
</div>

<style>
  .widgets-panel {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 4px;
    overflow: hidden;
    outline: none;
    color: #f5f5f7;
  }

  .main-row {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .nav-btn {
    width: 24px;
    height: 40px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #a8a8b3;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }

  .nav-btn:hover {
    color: #f5f5f7;
    background: #1c1c20;
  }

  .nav-btn svg {
    width: 16px;
    height: 16px;
  }

  .widget-stage {
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    overflow: hidden;
  }

  .view-title {
    font-size: 12px;
    line-height: 1.2;
    color: #a8a8b3;
    flex-shrink: 0;
  }

  /* Prayer */
  .prayer-view {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
  }

  .prayer-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
    color: #a8a8b3;
  }

  .prayer-next b {
    color: #34d399;
    font-weight: 600;
  }

  .prayer-meta {
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .prayer-hero {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
  }

  .prayer-cd {
    font-size: 30px;
    font-weight: 600;
    letter-spacing: -0.02em;
    line-height: 1;
    color: #34d399;
  }

  .prayer-at {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 1px;
  }

  .prayer-at-time {
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
    color: #f5f5f7;
  }

  .prayer-at-label {
    font-size: 12px;
    color: #a8a8b3;
  }

  .prayer-pg {
    height: 6px;
    border-radius: 3px;
    background: #2c2c31;
    overflow: hidden;
  }

  .prayer-pg-fill {
    height: 100%;
    border-radius: 3px;
    background: #34d399;
  }

  .prayer-chips {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
  }

  .prayer-chip {
    background: #18181b;
    border-radius: 10px;
    padding: 4px 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .prayer-chip.done {
    opacity: 0.65;
  }

  .prayer-chip.done .chip-name {
    color: #34d399;
  }

  .prayer-chip.nx {
    background: #12382c;
    box-shadow: inset 0 0 0 1.5px #34d399;
  }

  .prayer-chip.nx .chip-name {
    color: #a7f3d0;
  }

  .chip-name {
    font-size: 11px;
    color: #a8a8b3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .chip-time {
    font-size: 14px;
    font-weight: 600;
    color: #f5f5f7;
  }

  /* Weather */
  .weather-main {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .temp {
    color: #f5f5f7;
    font-size: 46px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .weather-icon {
    color: #fbbf24;
    display: inline-flex;
    flex-shrink: 0;
  }

  .weather-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .wx-title {
    color: #f5f5f7;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .wx-sub,
  .meta-row {
    color: #a8a8b3;
    font-size: 12px;
    line-height: 1.3;
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
  }

  .meta-row > span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .warn {
    color: var(--status-amber);
  }

  /* Football & Stocks (1 item per page) */
  .single-widget {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
    height: 98px;
    padding: 4px 0;
  }

  .single-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .league-status,
  .match-min {
    font-size: 11px;
    font-weight: 600;
    color: #a8a8b3;
  }

  .league-status.live,
  .match-min.live {
    color: #22c55e;
  }

  .score-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .team-side {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .team-code {
    font-size: 18px;
    font-weight: 600;
    color: #f5f5f7;
  }

  .team-name {
    font-size: 12px;
    color: #a8a8b3;
  }

  .score-val {
    font-size: 28px;
    font-weight: 500;
    color: #f5f5f7;
    letter-spacing: 0.04em;
  }

  .single-meta {
    font-size: 11px;
    color: #a8a8b3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .stock-sym-group {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .stock-sym {
    font-size: 14px;
    font-weight: 600;
    color: #f5f5f7;
  }

  .stock-name {
    font-size: 11px;
    color: #a8a8b3;
  }

  .stock-delta {
    font-size: 12px;
    font-weight: 600;
  }

  .stock-delta.up {
    color: #22c55e;
  }

  .stock-delta.down {
    color: #ef4444;
  }

  .stock-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .stock-price {
    font-size: 30px;
    font-weight: 300;
    line-height: 1.1;
    color: #f5f5f7;
  }

  /* World clock */
  .clock-list,
  .ai-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow: hidden;
  }

  .clock-row,
  .ai-row {
    height: 30px;
    background: #18181b;
    border-radius: 10px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .clock-row {
    justify-content: space-between;
  }

  .clock-left {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
  }

  .clock-label {
    color: #f5f5f7;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .offset {
    color: #a8a8b3;
    font-size: 12px;
  }

  .clock-time {
    color: #f5f5f7;
    font-size: 16px;
    font-weight: 600;
    flex-shrink: 0;
  }

  /* AI usage */
  .ai-name {
    width: 96px;
    color: #f5f5f7;
    font-size: 13px;
    font-weight: 600;
    flex-shrink: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ai-bar-track {
    flex: 1;
    min-width: 60px;
    height: 8px;
    border-radius: 4px;
    background: #2c2c31;
    overflow: hidden;
  }

  .ai-bar-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 200ms ease;
  }

  .ai-val {
    width: 96px;
    display: flex;
    align-items: baseline;
    justify-content: flex-end;
    gap: 6px;
    flex-shrink: 0;
    white-space: nowrap;
    overflow: hidden;
  }

  .ai-pct {
    font-size: 13px;
    font-weight: 700;
    color: #f5f5f7;
  }

  .ai-meta {
    font-size: 12px;
    color: #a8a8b3;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* System */
  .meters {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .meter {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .meter-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }

  .label {
    color: #f5f5f7;
    font-size: 14px;
    font-weight: 600;
  }

  .sys-val {
    color: #a8a8b3;
    font-size: 13px;
  }

  .track {
    height: 10px;
    border-radius: 5px;
    background: #2c2c31;
    overflow: hidden;
  }

  .fill {
    height: 100%;
    border-radius: 5px;
  }

  /* Pager */
  .dots {
    height: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .dot {
    width: 18px;
    height: 14px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    display: grid;
    place-items: center;
    cursor: pointer;
  }

  .dot span {
    width: 6px;
    height: 6px;
    border-radius: 3px;
    background: #52525b;
    transition: width 150ms ease, background-color 150ms ease;
  }

  .dot.active span {
    width: 18px;
    background: #34d399;
  }

  /* Empty + messages */
  .tnum {
    font-variant-numeric: tabular-nums;
  }

  .message,
  .empty-title {
    color: #f5f5f7;
    font-size: 16px;
    font-weight: 600;
    text-align: center;
  }

  .message {
    color: #a8a8b3;
    font-size: 13px;
    font-weight: 500;
  }

  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 12px 16px;
    border-radius: 20px;
    border: 1px dashed #3a3a42;
    text-align: center;
  }

  .empty-sub {
    color: #a8a8b3;
    font-size: 13px;
    line-height: 1.3;
  }

  .manage-btn {
    margin-top: 4px;
    height: 34px;
    padding: 0 16px;
    border: 0;
    border-radius: 12px;
    background: #f5f5f7;
    color: #000000;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }

  .manage-btn:hover {
    opacity: 0.9;
  }

  .dot:focus-visible,
  .nav-btn:focus-visible,
  .manage-btn:focus-visible {
    outline: 2px solid #f5f5f7;
    outline-offset: 2px;
  }

  /* Pomodoro */
  .pomo-view {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .pomo-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    line-height: 1.2;
    color: #a8a8b3;
  }

  .pomo-body {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 4px 0;
  }

  .pomo-left {
    display: flex;
    flex-direction: column;
    gap: 4px;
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
    font-size: 40px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1.08;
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
    width: 220px;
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
