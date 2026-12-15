// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../core/tauri", () => ({
  safeInvoke: vi.fn(),
  setFocusGuard: vi.fn()
}));

import { safeInvoke } from "../core/tauri";
import RemindersPanel from "./RemindersPanel.svelte";

const invoke = vi.mocked(safeInvoke);
const reminder = {
  id: 3,
  title: "tea",
  due_at: 0,
  formatted_due: "17:00",
  status: "active"
};

afterEach(cleanup);

beforeEach(() => {
  invoke.mockReset();
});

describe("RemindersPanel recovery", () => {
  it("keeps the reminder and offers retry when dismissal fails", async () => {
    invoke.mockResolvedValueOnce([reminder]);
    invoke.mockRejectedValueOnce(new Error("database unavailable"));
    const onRemindersChange = vi.fn();

    const { getByRole, findByText } = render(RemindersPanel, {
      reminders: [reminder],
      onRemindersChange,
      onAskAgent: vi.fn()
    });

    await waitFor(() => expect(onRemindersChange).toHaveBeenCalledWith([reminder]));
    onRemindersChange.mockClear();
    await fireEvent.click(getByRole("button", { name: "Dismiss reminder" }));

    expect(await findByText("Couldn't dismiss this reminder.")).toBeTruthy();
    expect(onRemindersChange).not.toHaveBeenCalled();
  });
});

describe("RemindersPanel capture", () => {
  it("adds a reminder from the inline composer", async () => {
    invoke.mockResolvedValueOnce([]);
    invoke.mockResolvedValueOnce(reminder);
    const onRemindersChange = vi.fn();

    const { getByPlaceholderText, getByRole } = render(RemindersPanel, {
      reminders: [],
      onRemindersChange,
      onAskAgent: vi.fn()
    });

    const input = getByPlaceholderText(/Remind me/) as HTMLInputElement;
    await fireEvent.input(input, { target: { value: "tea at 5pm" } });
    await fireEvent.click(getByRole("button", { name: "Add reminder" }));

    await waitFor(() =>
      expect(invoke).toHaveBeenCalledWith("add_reminder", { input: "tea at 5pm" })
    );
    expect(onRemindersChange).toHaveBeenCalledWith([reminder]);
    expect(input.value).toBe("");
  });
});
