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

const settings = {
  theme: "classic" as const,
  autostart: false,
  ai_quota_alerts: true,
  has_openrouter_key: true,
  openrouter_key_masked: "sk-test-•••d4b5"
};

describe("SettingsPanel recovery", () => {
  it("does not submit a typed key when only the theme changes", async () => {
    invoke.mockResolvedValueOnce(settings);
    invoke.mockResolvedValueOnce({ ...settings, theme: "instrument" });

    const { getByRole, findByPlaceholderText } = render(SettingsPanel, {
      theme: "classic",
      aiQuotaAlerts: true,
      miniMode: false,
      onThemeChange: vi.fn(),
      onAlertsChange: vi.fn(),
      onToggleMini: vi.fn(),
      onFocusChange: vi.fn(),
      onKeyChange: vi.fn()
    });

    const input = await findByPlaceholderText(/Configured/);
    await fireEvent.input(input, { target: { value: "sk-unsaved-key" } });
    await fireEvent.click(getByRole("button", { name: "Instrument" }));

    await waitFor(() => {
      const call = invoke.mock.calls.find(([cmd]) => cmd === "save_settings");
      expect(call).toBeTruthy();
      expect(call?.[1]).toMatchObject({ theme: "instrument", openrouterApiKey: null });
    });
  });

  it("rolls autostart back when saving fails", async () => {
    invoke.mockResolvedValueOnce(settings);
    invoke.mockRejectedValueOnce(new Error("disk full"));

    const { getByRole, findByPlaceholderText, findByRole, findByText } = render(SettingsPanel, {

      theme: "classic",
      aiQuotaAlerts: true,
      miniMode: false,
      onThemeChange: vi.fn(),
      onAlertsChange: vi.fn(),
      onToggleMini: vi.fn(),
      onFocusChange: vi.fn(),
      onKeyChange: vi.fn()
    });

    await findByPlaceholderText(/Configured/);
    await fireEvent.click(getByRole("switch", { name: "Autostart: Off" }));

    expect(await findByText("Save failed")).toBeTruthy();
    expect(await findByRole("switch", { name: "Autostart: Off" })).toBeTruthy();
  });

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
