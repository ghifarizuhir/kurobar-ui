// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../core/tauri", () => ({
  safeInvoke: vi.fn(),
  setFocusGuard: vi.fn()
}));

import { safeInvoke } from "../core/tauri";
import NotesPanel from "./NotesPanel.svelte";

const invoke = vi.mocked(safeInvoke);
const note = { id: 1, content: "Buy milk", created_at: 0, updated_at: 0 };

afterEach(cleanup);

beforeEach(() => {
  invoke.mockReset();
});

describe("NotesPanel recovery", () => {
  it("asks for confirmation before deleting a note", async () => {
    invoke.mockResolvedValue(null);
    const { getByRole, getByText, queryByText } = render(NotesPanel, {
      onFocusChange: vi.fn(),
      onAskAgent: vi.fn(),
      demoNotes: [note]
    });

    await fireEvent.click(getByRole("button", { name: "Delete note" }));

    expect(getByText("Buy milk")).toBeTruthy();
    expect(getByRole("button", { name: "Confirm delete note" })).toBeTruthy();

    await fireEvent.click(getByRole("button", { name: "Confirm delete note" }));

    await waitFor(() => expect(queryByText("Buy milk")).toBeNull());
  });

  it("keeps the note and retries when delete fails", async () => {
    invoke.mockRejectedValueOnce(new Error("database unavailable"));
    const { getByRole, getByText, queryByText } = render(NotesPanel, {
      onFocusChange: vi.fn(),
      onAskAgent: vi.fn(),
      demoNotes: [note]
    });

    await fireEvent.click(getByRole("button", { name: "Delete note" }));
    await fireEvent.click(getByRole("button", { name: "Confirm delete note" }));

    await waitFor(() => expect(getByText("Couldn't delete note.")).toBeTruthy());
    expect(getByText("Buy milk")).toBeTruthy();

    invoke.mockResolvedValueOnce(null);
    await fireEvent.click(getByRole("button", { name: "Retry" }));

    await waitFor(() => expect(queryByText("Buy milk")).toBeNull());
  });

  it("shows a retry row when notes fail to load", async () => {
    invoke.mockRejectedValueOnce(new Error("database unavailable"));
    const { getByRole, getByText } = render(NotesPanel, {
      onFocusChange: vi.fn(),
      onAskAgent: vi.fn()
    });

    await waitFor(() => expect(getByText("Couldn't load notes.")).toBeTruthy());

    invoke.mockResolvedValueOnce([note]);
    await fireEvent.click(getByRole("button", { name: "Retry" }));

    await waitFor(() => expect(getByText("Buy milk")).toBeTruthy());
  });
});
