<script lang="ts">
  import { relativeAge } from "../core/format";
  import {
    clampWidgetIndex,
    dayOffsetLabel,
    formatTemperature,
    widgetLabel,
    type WidgetCard,
    type WidgetId
  } from "../core/widgets";
  import Icon from "./Icon.svelte";
  import UsageRing from "./UsageRing.svelte";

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
      <span class="empty-sub">Choose widgets to show here from Hub settings.</span>
      <button type="button" class="manage-btn" onclick={onManage}>Manage widgets</button>
    </div>
  {:else}
    <div class="widget-stage">
      {#if activeCard.id === "prayer"}
        {#if activeCard.available && activeCard.next}
          {@const ringR = 46}
          {@const ringC = 2 * Math.PI * ringR}
          {@const progress = Math.max(0.08, Math.min(1, 1 - activeCard.next.in_minutes / 360))}
          <div class="prayer-layout">
            <div class="prayer-ring">
              <svg class="ring-svg" viewBox="0 0 102 102" aria-hidden="true">
                <circle cx="51" cy="51" r={ringR} class="ring-track" />
                <circle
                  cx="51"
                  cy="51"
                  r={ringR}
                  class="ring-arc"
                  stroke-dasharray={ringC}
                  stroke-dashoffset={ringC * (1 - progress)}
                />
              </svg>
              <div class="ring-center">
                <span class="next-label">NEXT PRAYER</span>
                <span class="next-name">{activeCard.next.name}</span>
                <span class="next-in tnum">in {activeCard.next.in_minutes}m</span>
                <span class="next-time tnum">{activeCard.next.time}</span>
              </div>
            </div>

            <div class="prayer-schedule">
              <div class="schedule-head">
                <span class="schedule-meta">
                  {[activeCard.date_label, activeCard.location_label].filter(Boolean).join(" · ")}
                </span>
                <span class="schedule-col">Adhan</span>
              </div>
              <div class="schedule-rows">
                {#each activeCard.times as time (time.name)}
                  <div class="schedule-row" class:active={time.name === activeCard.next.name}>
                    <span class="prayer-row-name">{time.name}</span>
                    <span class="prayer-row-time tnum">{time.time}</span>
                  </div>
                {/each}
              </div>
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
            <span class="weather-icon">
              <Icon name={activeCard.icon ?? "cloud"} size={26} />
            </span>
            <span class="temp tnum">
              {activeCard.temperature_c !== null ? formatTemperature(activeCard.temperature_c) : "--"}
            </span>
            <div class="weather-text">
              <span class="title">{bucketLabel(activeCard.bucket)}</span>
              {#if activeCard.high_c !== null && activeCard.low_c !== null}
                <span class="sub tnum">
                  H:{formatTemperature(activeCard.high_c)} L:{formatTemperature(activeCard.low_c)}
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
            <span class="title">
              <span>{activeCard.month}</span>
              <span class="tnum">{activeCard.year}</span>
            </span>
            <span class="sub">{activeCard.weekday}</span>
          </div>
        </div>
      {:else if activeCard.id === "world_clock"}
        {#if activeCard.clocks.length === 0}
          <div class="message">Add a city in Hub</div>
        {:else}
          <div class="clock-list">
            {#each activeCard.clocks as clock (clock.label)}
              <div class="clock-row">
                <span class="clock-label">{clock.label}</span>
                <span class="clock-time tnum">{clock.time}</span>
                {#if dayOffsetLabel(clock.day_offset)}
                  <span class="offset tnum">{dayOffsetLabel(clock.day_offset)}</span>
                {/if}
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
                <UsageRing
                  percent={tool.used_percent}
                  size={18}
                  mark={tool.short_mark}
                  working={tool.working}
                />
                <span class="ai-name">{tool.name}</span>
                <span class="pct tnum">{tool.used_percent}%</span>
              </div>
            {/each}
          </div>
        {/if}
      {:else if activeCard.id === "system"}
        <div class="meters">
          <div class="meter">
            <div class="meter-head">
              <span class="label">CPU {activeCard.cpu_percent}%</span>
            </div>
            <div class="track">
              <div class="fill" style:width={`${clampPercent(activeCard.cpu_percent)}%`}></div>
            </div>
          </div>
          <div class="meter">
            <div class="meter-head">
              <span class="label">RAM {activeCard.memory_percent}%</span>
              <span class="sub tnum">
                {(activeCard.memory_used_mb / 1024).toFixed(1)} / {(activeCard.memory_total_mb / 1024).toFixed(1)} GB
              </span>
            </div>
            <div class="track">
              <div class="fill" style:width={`${clampPercent(activeCard.memory_percent)}%`}></div>
            </div>
          </div>
        </div>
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
          ></button>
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
    gap: 6px;
    overflow: hidden;
    outline: none;
  }

  .widget-stage {
    flex: 1;
    min-height: 0;
    padding: 4px 6px;
    border-radius: 14px;
    background: transparent;
    border: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 7px;
    overflow: hidden;
  }

  .prayer-layout {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .prayer-ring {
    position: relative;
    width: 102px;
    height: 102px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
  }

  .ring-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .ring-track {
    fill: none;
    stroke: rgba(52, 211, 153, 0.2);
    stroke-width: 3.5;
  }

  .ring-arc {
    fill: none;
    stroke: #34d399;
    stroke-width: 3.5;
    stroke-linecap: round;
  }

  .ring-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
    text-align: center;
  }

  .next-label {
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #6ee7b7;
  }

  .next-name {
    font-size: 13px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--ink-primary);
  }

  .next-in {
    font-size: 13px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--ink-primary);
  }

  .next-time {
    font-size: 11px;
    font-weight: 600;
    color: #d1fae5;
  }

  .prayer-schedule {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .schedule-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px;
    font-size: 10px;
    color: #a7f3d0;
  }

  .schedule-meta {
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .schedule-col {
    flex-shrink: 0;
  }

  .schedule-rows {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .schedule-row {
    height: 17px;
    padding: 0 8px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: var(--ink-dim);
  }

  .schedule-row.active {
    background: rgba(24, 58, 44, 0.85);
    color: var(--ink-primary);
    font-weight: 600;
  }

  .schedule-row.active .prayer-row-time {
    color: #4ade80;
  }

  .prayer-row-time {
    font-weight: 600;
    color: var(--ink-primary);
  }

  .meta-row,
  .meter-head {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .title {
    color: var(--ink-primary);
    font-size: 13px;
    font-weight: 600;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sub,
  .meta-row,
  .ai-name,
  .clock-label,
  .empty-sub {
    color: var(--ink-dim);
    font-size: 11px;
    line-height: 1.3;
  }

  .meta-row {
    justify-content: space-between;
    gap: 10px;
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

  .tnum {
    font-variant-numeric: tabular-nums;
  }

  .message,
  .empty-title {
    color: var(--ink-primary);
    font-size: 12px;
    font-weight: 600;
    text-align: center;
  }

  .message {
    color: var(--ink-dim);
    font-weight: 500;
  }

  .weather-main {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .weather-icon {
    color: var(--ink-primary);
    display: inline-flex;
  }

  .temp {
    color: var(--ink-primary);
    font-size: 28px;
    font-weight: 300;
    letter-spacing: -0.02em;
    line-height: 1;
  }

  .weather-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .hijri {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .hijri-day {
    color: var(--ink-primary);
    font-size: 34px;
    font-weight: 300;
    line-height: 1;
  }

  .hijri-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .hijri-text .title {
    display: flex;
    gap: 5px;
  }

  .clock-list,
  .ai-list {
    display: flex;
    flex-direction: column;
    gap: 5px;
    overflow: hidden;
  }

  .clock-row,
  .ai-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    min-width: 0;
  }

  .clock-label,
  .ai-name {
    color: var(--ink-primary);
    font-size: 12px;
    font-weight: 500;
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clock-time,
  .pct {
    color: var(--ink-primary);
    font-weight: 600;
  }

  .offset {
    color: var(--accent);
    font-size: 11px;
    font-weight: 600;
  }

  .meters {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .meter {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .meter-head {
    justify-content: space-between;
  }

  .label {
    color: var(--ink-primary);
    font-size: 12px;
    font-weight: 600;
  }

  .track {
    height: 5px;
    border-radius: 999px;
    background: var(--surface-card-strong);
    overflow: hidden;
  }

  .fill {
    height: 100%;
    border-radius: inherit;
    background: var(--accent);
  }

  .dots {
    height: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    flex-shrink: 0;
  }

  .dot {
    width: 5px;
    height: 5px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: var(--ink-faint);
    cursor: pointer;
    transition: width 120ms ease, background-color 120ms ease;
  }

  .dot.active {
    width: 14px;
    background: var(--accent);
  }

  .dot:focus-visible,
  .manage-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 8px 12px;
    border-radius: 14px;
    background: var(--surface-card);
    border: 1px solid var(--hairline);
  }

  .manage-btn {
    margin-top: 2px;
    padding: 5px 10px;
    border: 1px solid var(--hairline);
    border-radius: 8px;
    background: var(--surface-card-strong);
    color: var(--ink-primary);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }

  .manage-btn:hover {
    background: var(--surface-hover);
  }
</style>
