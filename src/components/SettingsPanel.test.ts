// @vitest-environment jsdom
import { cleanup, fireEvent, render, waitFor } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../core/tauri", () => ({
  safeInvoke: vi.fn(),
  setFocusGuard: vi.fn()
}));

import { safeInvoke } from "../core/tauri";
import SettingsPanel from "./SettingsPanel.svelte";

const invoke = vi.mocked(safeInvoke);

afterEach(cleanup);

beforeEach(() => {
  invoke.mockReset();
});

describe("SettingsPanel recovery", () => {
  it("rolls back theme and alerts when saving fails", async () => {
    invoke.mockResolvedValueOnce({
      theme: "instrument",
      autostart: false,
      ai_quota_alerts: true,
      has_openrouter_key: true,
      openrouter_key_masked: "sk-test-...-d4b5"
    });
    invoke.mockRejectedValueOnce(new Error("disk full"));

    const onThemeChange = vi.fn();
    const onAlertsChange = vi.fn();
    const { getByRole, findByText } = render(SettingsPanel, {
      theme: "instrument",
      aiQuotaAlerts: true,
      miniMode: false,
      onThemeChange,
      onAlertsChange,
      onToggleMini: vi.fn(),
      onFocusChange: vi.fn(),
      onKeyChange: vi.fn()
    });

    await waitFor(() => expect(onThemeChange).toHaveBeenCalledWith("instrument"));

    await fireEvent.click(getByRole("button", { name: "Classic" }));

    expect(onThemeChange).toHaveBeenCalledWith("classic");
    await waitFor(() => expect(onThemeChange).toHaveBeenLastCalledWith("instrument"));
    expect(onAlertsChange).toHaveBeenLastCalledWith(true);
    expect(await findByText("Save failed")).toBeTruthy();
  });
});
