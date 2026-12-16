import { describe, expect, it } from "vitest";
import {
  PENDING_GLANCE_TTL_MS,
  clampWidgetIndex,
  dayOffsetLabel,
  defaultWidgetsConfig,
  formatTemperature,
  glanceActionForState,
  shouldClearGlanceForState,
  widgetLabel
} from "./widgets";

describe("widget helpers", () => {
  it("labels every widget", () => {
    expect(widgetLabel("prayer")).toBe("Prayer times");
    expect(widgetLabel("weather")).toBe("Weather");
    expect(widgetLabel("football")).toBe("Live football");
    expect(widgetLabel("stocks")).toBe("Live stocks");
    expect(widgetLabel("pomodoro")).toBe("Pomodoro");
    expect(widgetLabel("ai_usage")).toBe("AI usage");
    expect(widgetLabel("world_clock")).toBe("World clock");
    expect(widgetLabel("system")).toBe("System monitor");
  });

  it("clamps the focused card index", () => {
    expect(clampWidgetIndex(-1, 3)).toBe(0);
    expect(clampWidgetIndex(5, 3)).toBe(2);
    expect(clampWidgetIndex(1, 0)).toBe(0);
  });

  it("formats temperatures and day offsets", () => {
    expect(formatTemperature(28.4)).toBe("28°");
    expect(formatTemperature(-1.6)).toBe("-2°");
    expect(dayOffsetLabel(1)).toBe("+1d");
    expect(dayOffsetLabel(-1)).toBe("-1d");
    expect(dayOffsetLabel(0)).toBe("");
  });

  it("decides how to show a glance for each notch state", () => {
    for (const state of ["idle", "media", "mini"] as const) {
      expect(glanceActionForState(state)).toBe("show");
    }
    for (const state of ["peek", "volume"] as const) {
      expect(glanceActionForState(state)).toBe("hold");
    }
    for (const state of ["expanded", "task", "capture", "shelf"] as const) {
      expect(glanceActionForState(state)).toBe("drop");
    }
    expect(PENDING_GLANCE_TTL_MS).toBe(60_000);
  });

  it("clears pending glances when entering busy states", () => {
    for (const state of ["expanded", "task", "capture", "shelf"] as const) {
      expect(shouldClearGlanceForState(state)).toBe(true);
    }
    for (const state of ["idle", "media", "mini", "peek", "volume"] as const) {
      expect(shouldClearGlanceForState(state)).toBe(false);
    }
  });

  it("provides the default widget configuration", () => {
    expect(defaultWidgetsConfig()).toEqual({
      enabled: {
        prayer: false,
        weather: true,
        football: false,
        stocks: false,
        pomodoro: true,
        ai_usage: true,
        world_clock: false,
        system: false
      },
      location: null,
      prayer_method: "kemenag",
      prayer_lead_minutes: 15,
      weather_glances: true,
      quiet_hours: { enabled: true, start: "22:00", end: "06:00" },
      world_clocks: [],
      football_leagues: ["eng.1", "esp.1", "uefa.champions"],
      stock_symbols: ["NVDA", "AAPL", "TSLA"],
      pomodoro_focus_mins: 25,
      pomodoro_short_break_mins: 5,
      pomodoro_long_break_mins: 15,
      pomodoro_sessions_before_long: 4,
      pomodoro_task_label: "Deep work"
    });
  });
});
