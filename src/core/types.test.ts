import { describe, expect, it } from "vitest";
import { NOTCH_GEOMETRY, OVERLAY_WIDTH } from "./types";

describe("overlay geometry", () => {
  it("keeps the window and state geometry pinned", () => {
    expect(OVERLAY_WIDTH).toBe(560);
    expect(NOTCH_GEOMETRY.mini).toEqual({ width: 96, height: 6, radius: 3, earSize: 0 });
    expect(NOTCH_GEOMETRY.expanded).toEqual({ width: 520, height: 265, radius: 32, earSize: 10 });
  });
});
