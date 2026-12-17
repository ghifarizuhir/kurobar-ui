// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import SuggestionCard from "./SuggestionCard.svelte";

afterEach(cleanup);

describe("SuggestionCard", () => {
  it("renders title and all actions when acceptable", async () => {
    const onAccept = vi.fn();
    const { getByRole } = render(SuggestionCard, {
      title: "Bawa kabel besok?",
      subtitle: "Suggested reminder · 09:00",
      canAccept: true,
      onAccept,
      onEdit: vi.fn(),
      onDismiss: vi.fn()
    });

    await fireEvent.click(getByRole("button", { name: "Remind me" }));

    expect(onAccept).toHaveBeenCalledOnce();
    expect(getByRole("button", { name: "Edit" })).toBeTruthy();
    expect(getByRole("button", { name: "Dismiss" })).toBeTruthy();
  });

  it("hides Remind me for untimed suggestions and shows errors", () => {
    const { queryByRole, getByText } = render(SuggestionCard, {
      title: "Masih ada PR?",
      canAccept: false,
      error: "This suggestion has expired.",
      onEdit: vi.fn(),
      onDismiss: vi.fn()
    });

    expect(queryByRole("button", { name: "Remind me" })).toBeNull();
    expect(getByText("This suggestion has expired.")).toBeTruthy();
  });
});
