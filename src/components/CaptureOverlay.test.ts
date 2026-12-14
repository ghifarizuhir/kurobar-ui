// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import CaptureOverlay from "./CaptureOverlay.svelte";

afterEach(cleanup);

function mockBounds(width = 200, height = 100) {
  const original = HTMLElement.prototype.getBoundingClientRect;
  HTMLElement.prototype.getBoundingClientRect = function () {
    return {
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      toJSON: () => ({})
    } as DOMRect;
  };
  return () => {
    HTMLElement.prototype.getBoundingClientRect = original;
  };
}

describe("CaptureOverlay", () => {
  it("cancels on Escape", async () => {
    const onCancel = vi.fn();
    const { getByRole } = render(CaptureOverlay, {
      imageUrl: "data:image/png;base64,iVBORw0KGgo=",
      imageWidth: 400,
      imageHeight: 200,
      onFinish: vi.fn(),
      onCancel
    });

    await fireEvent.keyDown(getByRole("application"), { key: "Escape" });
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("maps a drag to physical pixels", async () => {
    const restore = mockBounds();
    const onFinish = vi.fn();
    const { getByRole } = render(CaptureOverlay, {
      imageUrl: "data:image/png;base64,iVBORw0KGgo=",
      imageWidth: 400,
      imageHeight: 200,
      onFinish,
      onCancel: vi.fn()
    });

    const root = getByRole("application");
    await fireEvent.mouseDown(root, { button: 0, clientX: 10, clientY: 20 });
    await fireEvent.mouseMove(window, { clientX: 110, clientY: 70 });
    await fireEvent.mouseUp(window);

    expect(onFinish).toHaveBeenCalledWith({ x: 20, y: 40, width: 200, height: 100 });
    restore();
  });

  it("cancels on right click", async () => {
    const onCancel = vi.fn();
    const { getByRole } = render(CaptureOverlay, {
      imageUrl: "data:image/png;base64,iVBORw0KGgo=",
      imageWidth: 400,
      imageHeight: 200,
      onFinish: vi.fn(),
      onCancel
    });

    await fireEvent.contextMenu(getByRole("application"));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
