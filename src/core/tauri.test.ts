// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const invoke = vi.fn(async () => null);

vi.mock("@tauri-apps/api/core", () => ({ invoke }));

import { setFocusGuard, setKeyboardMode } from "./tauri";

beforeEach(() => {
  invoke.mockClear();
  Object.defineProperty(window, "__TAURI_INTERNALS__", {
    configurable: true,
    value: {}
  });
  setKeyboardMode(false);
});

describe("focus guard", () => {
  it("stays focusable while keyboard mode is active", async () => {
    setKeyboardMode(true);

    await setFocusGuard(false);

    expect(invoke).not.toHaveBeenCalled();
  });

  it("drops focusability after keyboard mode ends", async () => {
    setKeyboardMode(true);
    setKeyboardMode(false);

    await setFocusGuard(false);

    expect(invoke).toHaveBeenCalledWith("set_notch_focusable", { focusable: false });
  });
});
