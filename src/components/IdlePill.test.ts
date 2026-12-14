// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import IdlePill from "./IdlePill.svelte";

afterEach(cleanup);

describe("IdlePill", () => {
  it("keeps the reminder label and shows the shelf badge", () => {
    const { getByText, getByRole } = render(IdlePill, {
      clock: "19:43",
      reminder: "20:00",
      shelfCount: 2,
      onOpenShelf: vi.fn()
    });
    expect(getByText("20:00")).toBeTruthy();
    expect(getByRole("button", { name: "Open shelf, 2 items" })).toBeTruthy();
  });

  it("does not render a badge for an empty shelf", () => {
    const { queryByRole } = render(IdlePill, {
      clock: "19:43",
      shelfCount: 0,
      onOpenShelf: vi.fn()
    });
    expect(queryByRole("button", { name: /Open shelf/ })).toBeNull();
  });
});
