// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExpandedHeader from "./ExpandedHeader.svelte";

afterEach(cleanup);

describe("ExpandedHeader", () => {
  it("keeps three primary tools and routes Hub directly from the toolbar", async () => {
    const onSelectTool = vi.fn();
    const onOpenHub = vi.fn();
    const { getByRole, queryByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool,
      onOpenHub
    });

    for (const label of ["Agent", "Media", "Pomodoro"]) {
      expect(getByRole("button", { name: label })).toBeTruthy();
    }
    expect(queryByRole("button", { name: "Notes" })).toBeNull();
    expect(queryByRole("button", { name: "Reminders" })).toBeNull();
    expect(queryByRole("button", { name: "Settings" })).toBeNull();
    expect(queryByRole("button", { name: "More tools" })).toBeNull();

    await fireEvent.click(getByRole("button", { name: "Open Hub" }));

    expect(onOpenHub).toHaveBeenCalledOnce();
    expect(onSelectTool).not.toHaveBeenCalled();
  });

  it("routes the Pomodoro tab to the pomodoro tool", async () => {
    const onSelectTool = vi.fn();
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool
    });

    await fireEvent.click(getByRole("button", { name: "Pomodoro" }));

    expect(onSelectTool).toHaveBeenCalledWith("pomodoro");
  });

  it("uses the fifth toolbar slot as the Hub button and routes Shelf with badge", async () => {
    const onSelectTool = vi.fn();
    const onOpenShelf = vi.fn();
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "shelf",
      shelfCount: 3,
      onOpenShelf,
      onSelectTool
    });

    const pomodoro = getByRole("button", { name: "Pomodoro" });
    const shelf = getByRole("button", { name: "Open shelf, 3 items" });
    expect(pomodoro.getAttribute("tabindex")).toBe("-1");
    expect(shelf.getAttribute("tabindex")).toBe("0");
    expect(shelf.getAttribute("aria-pressed")).toBe("true");
    expect(shelf.textContent).toContain("3");
    expect(getByRole("button", { name: "Open Hub" }).getAttribute("tabindex")).toBe("-1");
    expect(getByRole("button", { name: "Agent" }).getAttribute("tabindex")).toBe("-1");

    await fireEvent.click(shelf);
    expect(onSelectTool).toHaveBeenCalledWith("shelf");
    expect(onOpenShelf).toHaveBeenCalledOnce();
  });

  it("keeps the active tool as the toolbar tab stop", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "pomodoro",
      onSelectTool: vi.fn()
    });

    expect(getByRole("button", { name: "Pomodoro" }).getAttribute("tabindex")).toBe("0");
    expect(getByRole("button", { name: "Open Hub" }).getAttribute("tabindex")).toBe("-1");
  });

  it("marks the active primary tool", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "pomodoro",
      onSelectTool: vi.fn()
    });

    expect(getByRole("button", { name: "Pomodoro" }).getAttribute("aria-pressed")).toBe("true");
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

    const pomodoro = getByRole("button", { name: "Pomodoro" });
    pomodoro.focus();
    await fireEvent.click(pomodoro);

    expect(document.activeElement).toBe(pomodoro);
  });
});
