// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import VoiceStage from "./VoiceStage.svelte";

afterEach(cleanup);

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
    await fireEvent.click(getByRole("button", { name: "Type instead" }));

    expect(onAddKey).toHaveBeenCalledOnce();
    expect(onTypeInstead).toHaveBeenCalledOnce();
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
