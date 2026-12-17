// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import NotchShell from "./NotchShell.svelte";
import NotchShellHarness from "../../test/NotchShellHarness.svelte";

afterEach(cleanup);

function anchor(container: HTMLElement): Element {
  const element = container.querySelector(".notch-anchor");
  if (!element) throw new Error("notch anchor not rendered");
  return element;
}

describe("NotchShell state changes", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not open on hover while a reminder is due", async () => {
    vi.useFakeTimers();
    const onStateChange = vi.fn();
    const { container } = render(NotchShell, {
      notchState: "task",
      onStateChange
    });

    await fireEvent.mouseEnter(anchor(container));
    vi.advanceTimersByTime(500);

    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("still opens idle on hover", async () => {
    vi.useFakeTimers();
    const onStateChange = vi.fn();
    const { container } = render(NotchShell, {
      notchState: "idle",
      onStateChange
    });

    await fireEvent.mouseEnter(anchor(container));
    vi.advanceTimersByTime(200);

    expect(onStateChange).toHaveBeenCalledWith("expanded");
  });

  it("keeps click-to-open on the banner body", async () => {
    const onStateChange = vi.fn();
    const { container } = render(NotchShell, {
      notchState: "task",
      onStateChange
    });

    await fireEvent.click(anchor(container));

    expect(onStateChange).toHaveBeenCalledWith("expanded");
  });

  it("does not re-open when an inner action is clicked", async () => {
    const onStateChange = vi.fn();
    const onAction = vi.fn();
    const { container, getByRole } = render(NotchShellHarness, {
      onStateChange,
      onAction
    });

    await fireEvent.click(getByRole("button", { name: "Inside action" }));

    expect(onAction).toHaveBeenCalledOnce();
    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("still expands when the shell background is clicked", async () => {
    const onStateChange = vi.fn();
    const { container } = render(NotchShellHarness, {
      notchState: "idle",
      onStateChange,
      onAction: vi.fn()
    });

    await fireEvent.click(anchor(container));

    expect(onStateChange).toHaveBeenCalledWith("expanded");
  });

  it("does not open or expand on hover or background click for a suggestion", async () => {
    vi.useFakeTimers();
    const onStateChange = vi.fn();
    const { container } = render(NotchShell, {
      notchState: "suggestion",
      onStateChange
    });

    await fireEvent.mouseEnter(anchor(container));
    vi.advanceTimersByTime(600);
    await fireEvent.click(anchor(container));

    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("does not open capture or shelf on hover", async () => {
    for (const state of ["capture", "shelf"] as const) {
      vi.useFakeTimers();
      const onStateChange = vi.fn();
      const { container, unmount } = render(NotchShell, { notchState: state, onStateChange });
      await fireEvent.mouseEnter(anchor(container));
      vi.advanceTimersByTime(600);
      expect(onStateChange).not.toHaveBeenCalled();
      unmount();
    }
  });

  it("does not open capture or shelf on a background click", async () => {
    for (const state of ["capture", "shelf"] as const) {
      const onStateChange = vi.fn();
      const { container, unmount } = render(NotchShell, { notchState: state, onStateChange });
      await fireEvent.click(anchor(container));
      expect(onStateChange).not.toHaveBeenCalled();
      unmount();
    }
  });
});
