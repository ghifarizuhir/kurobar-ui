// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../core/tauri", () => ({
  safeInvoke: vi.fn(async () => null),
  safeListen: vi.fn(async () => () => {})
}));

import { safeInvoke } from "../core/tauri";
import VoiceStage from "./VoiceStage.svelte";

const invoke = vi.mocked(safeInvoke);

afterEach(cleanup);

beforeEach(() => {
  invoke.mockClear();
});

describe("VoiceStage first run", () => {
  it("replaces the voice CTA with setup actions when no key is configured", async () => {
    const onAddKey = vi.fn();
    const onTypeInstead = vi.fn();
    const { getByRole, getByText, queryByRole } = render(VoiceStage, {
      hasOpenrouterKey: false,
      onAddKey,
      onTypeInstead
    });

    expect(queryByRole("button", { name: /Hold or Click to Talk/ })).toBeNull();
    expect(getByText(/OpenRouter key/)).toBeTruthy();

    await fireEvent.click(getByRole("button", { name: "Add key" }));
    await fireEvent.click(getByRole("button", { name: "Type a note" }));

    expect(onAddKey).toHaveBeenCalledOnce();
    expect(onTypeInstead).toHaveBeenCalledOnce();
  });

  it("does not offer the voice CTA before settings have loaded", () => {
    const { getByText, queryByRole } = render(VoiceStage, {
      hasOpenrouterKey: null
    });

    expect(queryByRole("button", { name: /Hold or Click to Talk/ })).toBeNull();
    expect(getByText(/Checking voice setup/)).toBeTruthy();
  });

  it("starts from a neutral prompt, not a fabricated transcript", () => {
    const { getByText, queryByText } = render(VoiceStage, {
      hasOpenrouterKey: true
    });

    expect(queryByText(/Hey, what’s on my schedule today/)).toBeNull();
    expect(getByText(/save a note or set a reminder/)).toBeTruthy();
    expect(getByText("Hold or Click to Talk")).toBeTruthy();
  });
});

describe("VoiceStage recording lifecycle", () => {
  it("cancels an active recording when the stage unmounts", async () => {
    const { unmount } = render(VoiceStage, {
      active: true,
      autoListenNonce: 1,
      hasOpenrouterKey: true
    });

    await waitFor(() => expect(invoke).toHaveBeenCalledWith("voice_start_listening"));

    unmount();

    await waitFor(() => expect(invoke).toHaveBeenCalledWith("voice_cancel"));
  });
});
