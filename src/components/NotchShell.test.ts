// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import NotchShell from "./NotchShell.svelte";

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
});
