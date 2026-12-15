// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import NotesPanel from "./NotesPanel.svelte";
import RemindersPanel from "./RemindersPanel.svelte";

afterEach(cleanup);

describe("first-run empty states", () => {
  it("offers inline text capture instead of dictation when voice is unavailable", () => {
    const { getByPlaceholderText, queryByText } = render(NotesPanel, {
      onFocusChange: vi.fn(),
      onAskAgent: vi.fn(),
      voiceAvailable: false
    });

    expect(getByPlaceholderText(/Type a note/)).toBeTruthy();
    expect(queryByText("Dictate a note")).toBeNull();
  });

  it("offers inline text capture instead of a voice reminder when voice is unavailable", () => {
    const { getByPlaceholderText, queryByText } = render(RemindersPanel, {
      reminders: [],
      onRemindersChange: vi.fn(),
      onAskAgent: vi.fn(),
      voiceAvailable: false
    });

    expect(getByPlaceholderText(/Remind me/)).toBeTruthy();
    expect(queryByText("Say a reminder")).toBeNull();
  });
});
