// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExpandedHeader from "./ExpandedHeader.svelte";

afterEach(cleanup);

describe("ExpandedHeader", () => {
  it("opens the Hub from the overflow menu", async () => {
    const onOpenHub = vi.fn();
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn(),
      onOpenHub
    });

    await fireEvent.click(getByRole("button", { name: "More tools" }));
    await fireEvent.click(getByRole("menuitem", { name: "Open Hub" }));

    expect(onOpenHub).toHaveBeenCalledOnce();
  });

  it("keeps four primary tools and selects settings from overflow", async () => {
    const onSelectTool = vi.fn();
    const { getByRole, queryByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool,
      onOpenHub: vi.fn()
    });

    for (const label of ["Agent", "Media", "Notes", "Reminders"]) {
      expect(getByRole("button", { name: label })).toBeTruthy();
    }
    expect(queryByRole("button", { name: "Settings" })).toBeNull();

    await fireEvent.click(getByRole("button", { name: "More tools" }));
    await fireEvent.click(getByRole("menuitemradio", { name: "Settings" }));

    expect(onSelectTool).toHaveBeenCalledWith("settings");
  });

  it("marks the active primary tool", () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "notes",
      onSelectTool: vi.fn(),
      onOpenHub: vi.fn()
    });

    expect(getByRole("button", { name: "Notes" }).getAttribute("aria-pressed")).toBe("true");
    expect(getByRole("button", { name: "Media" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("moves focus through the overflow menu and returns it on Escape", async () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn(),
      onOpenHub: vi.fn()
    });

    const trigger = getByRole("button", { name: "More tools" });
    await fireEvent.click(trigger);

    const ai = getByRole("menuitemradio", { name: "AI Usage" });
    const settings = getByRole("menuitemradio", { name: "Settings" });
    await waitFor(() => expect(document.activeElement).toBe(ai));

    await fireEvent.keyDown(ai, { key: "ArrowDown" });
    expect(document.activeElement).toBe(settings);

    const onDocKey = vi.fn();
    document.addEventListener("keydown", onDocKey);
    await fireEvent.keyDown(settings, { key: "Escape" });
    document.removeEventListener("keydown", onDocKey);

    expect(onDocKey).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("uses a single toolbar tab stop and arrow-key navigation", async () => {
    const { getByRole } = render(ExpandedHeader, {
      clock: "18:59",
      dateLabel: "Sun, Dec 13",
      activeTool: "home",
      onSelectTool: vi.fn(),
      onOpenHub: vi.fn()
    });

    const agent = getByRole("button", { name: "Agent" });
    const media = getByRole("button", { name: "Media" });
    expect(agent.getAttribute("tabindex")).toBe("0");
    expect(media.getAttribute("tabindex")).toBe("-1");

    agent.focus();
    await fireEvent.keyDown(agent, { key: "ArrowRight" });
    expect(document.activeElement).toBe(media);
  });
});
