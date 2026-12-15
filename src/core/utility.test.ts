import { describe, expect, it } from "vitest";
import {
  canAcceptDrop,
  canShowShortcutNotice,
  canStartCapture,
  isUtilityState,
  shouldQueueDue
} from "./utility";

describe("utility state guards", () => {
  it("treats capture and shelf as utility states", () => {
    expect(isUtilityState("capture")).toBe(true);
    expect(isUtilityState("shelf")).toBe(true);
    expect(isUtilityState("idle")).toBe(false);
  });

  it("starts capture only from mini, idle, or media", () => {
    expect(canStartCapture("mini", false)).toBe(true);
    expect(canStartCapture("idle", false)).toBe(true);
    expect(canStartCapture("media", false)).toBe(true);
    expect(canStartCapture("task", false)).toBe(false);
    expect(canStartCapture("expanded", false)).toBe(false);
    expect(canStartCapture("capture", false)).toBe(false);
    expect(canStartCapture("idle", true)).toBe(false);
  });

  it("accepts drops only from idle, media, or shelf", () => {
    expect(canAcceptDrop("idle")).toBe(true);
    expect(canAcceptDrop("media")).toBe(true);
    expect(canAcceptDrop("shelf")).toBe(true);
    for (const state of ["mini", "task", "capture", "expanded"] as const) {
      expect(canAcceptDrop(state)).toBe(false);
    }
  });

  it("queues due reminders during utilities and inputs", () => {
    expect(shouldQueueDue("capture", false)).toBe(true);
    expect(shouldQueueDue("shelf", false)).toBe(true);
    expect(shouldQueueDue("expanded", false)).toBe(true);
    expect(shouldQueueDue("idle", true)).toBe(true);
    expect(shouldQueueDue("idle", false)).toBe(false);
  });

  it("shows the shortcut notice only in resting states without due or input", () => {
    expect(canShowShortcutNotice("idle", false, false)).toBe(true);
    expect(canShowShortcutNotice("media", false, false)).toBe(true);
    expect(canShowShortcutNotice("mini", false, false)).toBe(true);
    for (const state of ["expanded", "peek", "capture", "shelf", "task"] as const) {
      expect(canShowShortcutNotice(state, false, false)).toBe(false);
    }
    expect(canShowShortcutNotice("idle", true, false)).toBe(false);
    expect(canShowShortcutNotice("idle", false, true)).toBe(false);
  });
});
