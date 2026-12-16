// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import PomodoroPanel from "./PomodoroPanel.svelte";
import { defaultPomodoroState, type PomodoroState } from "../core/pomodoro";

afterEach(cleanup);

describe("PomodoroPanel", () => {
  it("renders ready focus state with duration presets and dispatches preset/toggle", async () => {
    const onAction = vi.fn();
    const { getByRole, getByText } = render(PomodoroPanel, {
      pomodoro: defaultPomodoroState(),
      onAction
    });

    expect(getByText("25:00")).toBeTruthy();
    expect(getByText("READY · Deep work")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "45m" }));
    expect(onAction).toHaveBeenCalledWith({ type: "set_preset", minutes: 45 });

    await fireEvent.click(getByRole("button", { name: "Start timer" }));
    expect(onAction).toHaveBeenCalledWith({ type: "toggle" });
  });

  it("renders running state with pause, reset, and skip actions", async () => {
    const onAction = vi.fn();
    const running: PomodoroState = {
      ...defaultPomodoroState(),
      status: "running",
      remaining_secs: 900,
      formatted: "15:00",
      progress: 0.4
    };
    const { getByRole, getByText } = render(PomodoroPanel, {
      pomodoro: running,
      onAction
    });

    expect(getByText("15:00")).toBeTruthy();
    expect(getByText("FOCUS · Deep work")).toBeTruthy();

    await fireEvent.click(getByRole("button", { name: "Pause timer" }));
    expect(onAction).toHaveBeenCalledWith({ type: "toggle" });

    await fireEvent.click(getByRole("button", { name: "Reset timer" }));
    expect(onAction).toHaveBeenCalledWith({ type: "reset" });

    await fireEvent.click(getByRole("button", { name: "Skip phase" }));
    expect(onAction).toHaveBeenCalledWith({ type: "skip" });
  });
});
