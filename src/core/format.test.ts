import { describe, expect, it } from "vitest";
import { categoryForMime, formatBytes, relativeAge } from "./format";

describe("shelf formatting", () => {
  it("uses binary units with one decimal for larger values", () => {
    expect(formatBytes(820 * 1024)).toBe("820 KB");
    expect(formatBytes(1.4 * 1024 * 1024)).toBe("1.4 MB");
    expect(formatBytes(1_073_741_824)).toBe("1 GB");
  });

  it("formats relative ages", () => {
    expect(relativeAge(1_000, 1_000)).toBe("just now");
    expect(relativeAge(1_000, 1_120)).toBe("2m");
    expect(relativeAge(1_000, 1_000 + 7_200)).toBe("2h");
  });

  it("maps mime groups to categories", () => {
    expect(categoryForMime("image/png")).toBe("image");
    expect(categoryForMime("application/pdf")).toBe("document");
    expect(categoryForMime(null)).toBe("other");
  });
});
