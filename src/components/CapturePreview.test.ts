// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import CapturePreview from "./CapturePreview.svelte";

afterEach(cleanup);

const base = {
  imageUrl: "data:image/png;base64,iVBORw0KGgo=",
  width: 1280,
  height: 720,
  sizeBytes: 1_400_000,
  mode: "preview" as const,
  shelfCount: 0,
  maxItems: 20
};

describe("CapturePreview", () => {
  it("shows dimensions and calls save or discard", async () => {
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    const { getByText, getByRole } = render(CapturePreview, {
      ...base,
      onSave,
      onDiscard,
      onUndo: vi.fn()
    });
    expect(getByText("1280 × 720")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Save to shelf" }));
    await fireEvent.click(getByRole("button", { name: "Discard" }));
    expect(onSave).toHaveBeenCalledOnce();
    expect(onDiscard).toHaveBeenCalledOnce();
  });

  it("disables save when the shelf is full", () => {
    const { getByRole, getByText } = render(CapturePreview, {
      ...base,
      shelfCount: 20,
      onSave: vi.fn(),
      onDiscard: vi.fn(),
      onUndo: vi.fn()
    });
    expect((getByRole("button", { name: "Save to shelf" }) as HTMLButtonElement).disabled).toBe(
      true
    );
    expect(getByText("Shelf full — clear items first")).toBeTruthy();
  });

  it("shows undo in discarded mode", async () => {
    const onUndo = vi.fn();
    const { getByRole } = render(CapturePreview, {
      ...base,
      mode: "discarded",
      onSave: vi.fn(),
      onDiscard: vi.fn(),
      onUndo
    });
    await fireEvent.click(getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledOnce();
  });

  it("keeps the preview when save fails", () => {
    const { getByText, getByRole } = render(CapturePreview, {
      ...base,
      error: "Couldn't save — try again.",
      onSave: vi.fn(),
      onDiscard: vi.fn(),
      onUndo: vi.fn()
    });
    expect(getByText("Couldn't save — try again.")).toBeTruthy();
    expect(getByRole("button", { name: "Try again" })).toBeTruthy();
  });
});
