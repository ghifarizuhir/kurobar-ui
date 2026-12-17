import { describe, expect, it } from "vitest";
import { NOTCH_GEOMETRY, OVERLAY_WIDTH } from "./types";

describe("overlay geometry", () => {
  it("keeps the window and state geometry pinned", () => {
    expect(OVERLAY_WIDTH).toBe(560);
    expect(NOTCH_GEOMETRY.mini).toEqual({ width: 96, height: 6, radius: 3, earSize: 0 });
    expect(NOTCH_GEOMETRY.expanded).toEqual({ width: 520, height: 265, radius: 32, earSize: 10 });
  });

  it("adds the capture and shelf utility states", () => {
    expect(NOTCH_GEOMETRY.capture).toEqual({ width: 420, height: 240, radius: 28, earSize: 10 });
    expect(NOTCH_GEOMETRY.shelf).toEqual({ width: 420, height: 240, radius: 28, earSize: 10 });
  });

  it("adds the suggestion card state", () => {
    expect(NOTCH_GEOMETRY.suggestion).toEqual({ width: 420, height: 88, radius: 26, earSize: 10 });
  });
});
