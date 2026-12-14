import { describe, expect, it } from "vitest";
import { physicalRect } from "./selection";

describe("physicalRect", () => {
  it("maps a CSS selection to image pixels", () => {
    expect(
      physicalRect(
        { x: 10, y: 20, width: 100, height: 50 },
        { width: 200, height: 100 },
        { width: 400, height: 200 }
      )
    ).toEqual({ x: 20, y: 40, width: 200, height: 100 });
  });

  it("clamps to the image and rejects tiny selections", () => {
    expect(
      physicalRect(
        { x: 190, y: 90, width: 100, height: 50 },
        { width: 200, height: 100 },
        { width: 400, height: 200 }
      )
    ).toEqual({ x: 380, y: 180, width: 20, height: 20 });
    expect(
      physicalRect(
        { x: 0, y: 0, width: 2, height: 2 },
        { width: 200, height: 100 },
        { width: 400, height: 200 }
      )
    ).toBeNull();
  });

  it("normalizes negative selections and rejects zero viewports", () => {
    expect(
      physicalRect(
        { x: -10, y: -10, width: 20, height: 20 },
        { width: 200, height: 100 },
        { width: 400, height: 200 }
      )
    ).toEqual({ x: 0, y: 0, width: 20, height: 20 });
    expect(
      physicalRect(
        { x: 0, y: 0, width: 20, height: 20 },
        { width: 0, height: 100 },
        { width: 400, height: 200 }
      )
    ).toBeNull();
  });
});
