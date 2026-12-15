// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { tick } from "svelte";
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

function stubPointerCapture(root: HTMLElement) {
  const setPointerCapture = vi.fn();
  const releasePointerCapture = vi.fn();
  Object.assign(root, {
    setPointerCapture,
    releasePointerCapture,
    hasPointerCapture: vi.fn(() => true)
  });
  return { setPointerCapture, releasePointerCapture };
}

async function firePointer(
  target: HTMLElement | Window,
  type: string,
  init: { pointerId?: number; button?: number; clientX?: number; clientY?: number }
) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: init.button ?? 0,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0
  });
  Object.defineProperty(event, "pointerId", { value: init.pointerId ?? 1 });
  await fireEvent(target, event);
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

  it("maps a pointer drag to physical pixels and captures the pointer", async () => {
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
    const { setPointerCapture } = stubPointerCapture(root);
    await firePointer(root, "pointerdown", { button: 0, pointerId: 1, clientX: 10, clientY: 20 });
    await firePointer(root, "pointermove", { pointerId: 1, clientX: 110, clientY: 70 });
    await firePointer(root, "pointerup", { pointerId: 1 });

    expect(setPointerCapture).toHaveBeenCalledWith(1);
    expect(onFinish).toHaveBeenCalledWith({ x: 20, y: 40, width: 200, height: 100 });
    restore();
  });

  it("cancels an active drag on pointer cancel and allows a new drag", async () => {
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
    const { releasePointerCapture } = stubPointerCapture(root);
    await firePointer(root, "pointerdown", { button: 0, pointerId: 1, clientX: 10, clientY: 20 });
    await firePointer(root, "pointermove", { pointerId: 1, clientX: 50, clientY: 60 });
    expect(root.querySelector(".selection")).not.toBeNull();

    await firePointer(root, "pointercancel", { pointerId: 1 });
    expect(root.querySelector(".selection")).toBeNull();
    expect(onFinish).not.toHaveBeenCalled();
    expect(releasePointerCapture).toHaveBeenCalledWith(1);

    await firePointer(root, "pointerdown", { button: 0, pointerId: 2, clientX: 20, clientY: 20 });
    await firePointer(root, "pointermove", { pointerId: 2, clientX: 70, clientY: 70 });
    await firePointer(root, "pointerup", { pointerId: 2 });
    expect(onFinish).toHaveBeenCalledWith({ x: 40, y: 40, width: 100, height: 100 });
    restore();
  });

  it("clears the drag on window blur", async () => {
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
    stubPointerCapture(root);
    await firePointer(root, "pointerdown", { button: 0, pointerId: 1, clientX: 10, clientY: 20 });
    await firePointer(root, "pointermove", { pointerId: 1, clientX: 50, clientY: 60 });
    window.dispatchEvent(new Event("blur"));
    await tick();
    expect(root.querySelector(".selection")).toBeNull();
    await firePointer(root, "pointerup", { pointerId: 1 });
    expect(onFinish).not.toHaveBeenCalled();
    restore();
  });

  it("tracks drags on window when pointer capture is unavailable", async () => {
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
    await firePointer(root, "pointerdown", { button: 0, pointerId: 1, clientX: 10, clientY: 20 });
    await firePointer(window, "pointermove", { pointerId: 1, clientX: 110, clientY: 70 });
    await firePointer(window, "pointerup", { pointerId: 1 });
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
