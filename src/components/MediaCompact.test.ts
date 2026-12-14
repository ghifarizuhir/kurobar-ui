// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import MediaCompact from "./MediaCompact.svelte";

afterEach(cleanup);

describe("MediaCompact", () => {
  it("shows the shelf badge beside the media glyph", () => {
    const { getByRole } = render(MediaCompact, {
      playing: true,
      shelfCount: 1,
      onOpenShelf: vi.fn()
    });
    expect(getByRole("button", { name: "Open shelf, 1 item" })).toBeTruthy();
  });

  it("does not render a badge for an empty shelf", () => {
    const { queryByRole } = render(MediaCompact, {
      playing: true,
      shelfCount: 0,
      onOpenShelf: vi.fn()
    });
    expect(queryByRole("button", { name: /Open shelf/ })).toBeNull();
  });
});
