// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import TaskBanner from "./TaskBanner.svelte";
import TaskBannerHarness from "../../test/TaskBannerHarness.svelte";

afterEach(cleanup);

describe("TaskBanner", () => {
  it("defaults to done and snooze actions", () => {
    const { getByRole } = render(TaskBanner, {
      title: "Standup",
      subtitle: "Reminder · 09:00",
      onPrimary: vi.fn(),
      onSecondary: vi.fn()
    });

    expect(getByRole("button", { name: "Done" })).toBeTruthy();
    expect(getByRole("button", { name: "Snooze 10 min" })).toBeTruthy();
  });

  it("keeps action clicks inside the banner", async () => {
    const onPrimary = vi.fn();
    const onShellClick = vi.fn();
    const { getByRole } = render(TaskBannerHarness, { onPrimary, onShellClick });

    await fireEvent.click(getByRole("button", { name: "Done" }));

    expect(onPrimary).toHaveBeenCalledOnce();
    expect(onShellClick).not.toHaveBeenCalled();
  });

  it("keeps banner body clicks inside the banner", async () => {
    const onShellClick = vi.fn();
    const { getByText } = render(TaskBannerHarness, { onShellClick });

    await fireEvent.click(getByText("Standup"));

    expect(onShellClick).not.toHaveBeenCalled();
  });

  it("renders a single undo action without snooze", () => {
    const { getByRole, queryByRole } = render(TaskBanner, {
      title: "Reminder dismissed",
      subtitle: "Standup",
      primaryLabel: "Undo",
      secondaryLabel: null,
      onPrimary: vi.fn()
    });

    expect(getByRole("button", { name: "Undo" })).toBeTruthy();
    expect(queryByRole("button", { name: /Snooze/ })).toBeNull();
  });

  it("shows a save failure in the subtitle", () => {
    const { getByText } = render(TaskBanner, {
      title: "Standup",
      subtitle: "Reminder · 09:00",
      error: "Couldn't update reminder. Try again.",
      onPrimary: vi.fn(),
      onSecondary: vi.fn()
    });

    expect(getByText("Couldn't update reminder. Try again.")).toBeTruthy();
  });
});
