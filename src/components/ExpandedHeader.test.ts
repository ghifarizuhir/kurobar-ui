// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import ExpandedHeader from "./ExpandedHeader.svelte";

describe("ExpandedHeader", () => {
  it("invokes the Hub callback without importing the app", async () => {
    const onOpenHub = vi.fn();
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn(),
      onOpenHub
    });

    await fireEvent.click(getByRole("button", { name: "Open Hub" }));
    expect(onOpenHub).toHaveBeenCalledOnce();
  });
});
