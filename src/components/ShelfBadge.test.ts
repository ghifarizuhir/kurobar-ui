// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ShelfBadge from "./ShelfBadge.svelte";

afterEach(cleanup);

describe("ShelfBadge", () => {
  it("shows the count and calls onOpen", async () => {
    const onOpen = vi.fn();
    const { getByRole } = render(ShelfBadge, { count: 3, onOpen });
    const button = getByRole("button", { name: "Open shelf, 3 items" });
    await fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("uses the singular label for one item", () => {
    const { getByRole } = render(ShelfBadge, { count: 1, onOpen: vi.fn() });
    expect(getByRole("button", { name: "Open shelf, 1 item" })).toBeTruthy();
  });
});
