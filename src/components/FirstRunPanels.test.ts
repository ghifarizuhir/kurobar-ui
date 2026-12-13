// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import NotesPanel from "./NotesPanel.svelte";
import RemindersPanel from "./RemindersPanel.svelte";

afterEach(cleanup);

describe("first-run empty states", () => {
  it("offers key setup instead of dictation when voice is unavailable", () => {
    const { getByRole, queryByText } = render(NotesPanel, {
      onFocusChange: vi.fn(),
      onAskAgent: vi.fn(),
      voiceAvailable: false
    });

    expect(getByRole("button", { name: "Add key" })).toBeTruthy();
    expect(queryByText("Dictate Note")).toBeNull();
  });

  it("offers key setup instead of a voice reminder when voice is unavailable", () => {
    const { getByRole, queryByText } = render(RemindersPanel, {
      reminders: [],
      onRemindersChange: vi.fn(),
      onAskAgent: vi.fn(),
      voiceAvailable: false
    });

    expect(getByRole("button", { name: "Add key" })).toBeTruthy();
    expect(queryByText("Say a Reminder")).toBeNull();
  });
});
