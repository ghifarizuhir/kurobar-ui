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
    expect(getByText("Shelf is full. Remove some items first.")).toBeTruthy();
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
      error: "Couldn't save. Try again.",
      onSave: vi.fn(),
      onDiscard: vi.fn(),
      onUndo: vi.fn()
    });
    expect(getByText("Couldn't save. Try again.")).toBeTruthy();
    expect(getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("shows saving label and disables both actions while saving", () => {
    const { getByRole } = render(CapturePreview, {
      ...base,
      saving: true,
      onSave: vi.fn(),
      onDiscard: vi.fn(),
      onUndo: vi.fn()
    });
    const save = getByRole("button", { name: "Saving…" }) as HTMLButtonElement;
    const discard = getByRole("button", { name: "Discard" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    expect(discard.disabled).toBe(true);
  });

  it("shows discard error and disables undo while busy", () => {
    const { getByText, getByRole } = render(CapturePreview, {
      ...base,
      mode: "discarded",
      error: "Couldn't discard. Press Esc to retry.",
      saving: true,
      onSave: vi.fn(),
      onDiscard: vi.fn(),
      onUndo: vi.fn()
    });
    expect(getByText("Couldn't discard. Press Esc to retry.")).toBeTruthy();
    expect((getByRole("button", { name: "Undo" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
