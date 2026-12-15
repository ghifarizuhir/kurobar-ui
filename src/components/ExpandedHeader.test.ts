// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExpandedHeader from "./ExpandedHeader.svelte";

afterEach(cleanup);

describe("ExpandedHeader", () => {
  it("keeps three primary tools and routes overflow to the Tools panel", async () => {
    const onSelectTool = vi.fn();
    const { getByRole, queryByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool
    });

    for (const label of ["Agent", "Media", "Widgets"]) {
      expect(getByRole("button", { name: label })).toBeTruthy();
    }
    expect(queryByRole("button", { name: "Notes" })).toBeNull();
    expect(queryByRole("button", { name: "Reminders" })).toBeNull();
    expect(queryByRole("button", { name: "Settings" })).toBeNull();

    await fireEvent.click(getByRole("button", { name: "More tools" }));

    expect(onSelectTool).toHaveBeenCalledWith("more");
  });

  it("routes the Widgets tab to the widgets tool", async () => {
    const onSelectTool = vi.fn();
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool
    });

    await fireEvent.click(getByRole("button", { name: "Widgets" }));

    expect(onSelectTool).toHaveBeenCalledWith("widgets");
  });

  it("uses the sixth toolbar slot as the overflow tab stop", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn()
    });

    const widgets = getByRole("button", { name: "Widgets" });
    expect(widgets.getAttribute("tabindex")).toBe("-1");
    expect(getByRole("button", { name: "More tools" }).getAttribute("tabindex")).toBe("-1");
    expect(getByRole("button", { name: "Agent" }).getAttribute("tabindex")).toBe("0");
  });

  it("focuses the overflow tab stop when an overflow tool is active", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "more",
      onSelectTool: vi.fn()
    });

    expect(getByRole("button", { name: "More tools" }).getAttribute("tabindex")).toBe("0");
    expect(getByRole("button", { name: "Widgets" }).getAttribute("tabindex")).toBe("-1");
  });

  it("shows which overflow tool is active", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "settings",
      onSelectTool: vi.fn()
    });

    const more = getByRole("button", { name: "More tools" });
    expect(more.getAttribute("aria-pressed")).toBe("true");
    expect(more.getAttribute("data-label")).toBe("Settings");
  });

  it("marks the active primary tool", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "widgets",
      onSelectTool: vi.fn()
    });

    expect(getByRole("button", { name: "Widgets" }).getAttribute("aria-pressed")).toBe("true");
    expect(getByRole("button", { name: "Media" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("uses a single toolbar tab stop and arrow-key navigation", async () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn()
    });

    const agent = getByRole("button", { name: "Agent" });
    const media = getByRole("button", { name: "Media" });
    expect(agent.getAttribute("tabindex")).toBe("0");
    expect(media.getAttribute("tabindex")).toBe("-1");

    agent.focus();
    await fireEvent.keyDown(agent, { key: "ArrowRight" });
    expect(document.activeElement).toBe(media);
  });

  it("keeps focus on a primary tool after selecting it", async () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn()
    });

    const widgets = getByRole("button", { name: "Widgets" });
    widgets.focus();
    await fireEvent.click(widgets);

    expect(document.activeElement).toBe(widgets);
  });
});
