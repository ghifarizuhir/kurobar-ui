<script lang="ts">
  import { relativeAge } from "../core/format";
  import {
    clampWidgetIndex,
    dayOffsetLabel,
    formatTemperature,
    widgetLabel,
    type PrayerTime,
    type WidgetCard,
    type WidgetId
  } from "../core/widgets";
  import Icon from "./Icon.svelte";

  interface Props {
    cards: WidgetCard[];
    onManage: () => void;
    onActiveCardChange?: (id: WidgetId | null) => void;
  }

  let { cards, onManage, onActiveCardChange }: Props = $props();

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
</script>

<div
  class="widgets-panel"
  aria-label="Widgets"
  role="tablist"
  tabindex="0"
  onkeydown={handleKey}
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
        {:else if activeCard.id === "hijri"}
          <div class="hijri">
            <span class="hijri-day tnum">{activeCard.day}</span>
            <div class="hijri-text">
              <span class="hijri-title">
                <span>{activeCard.month}</span>
                <span class="tnum">{activeCard.year}</span>
              </span>
              <span class="hijri-sub">{activeCard.weekday}</span>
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

  /* Hijri */
  .hijri {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .hijri-day {
    color: #f5f5f7;
    font-size: 54px;
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  .hijri-text {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .hijri-title {
    color: #f5f5f7;
    font-size: 18px;
    font-weight: 600;
    display: flex;
    gap: 5px;
  }

  .hijri-sub {
    color: #a8a8b3;
    font-size: 13px;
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
</style>
