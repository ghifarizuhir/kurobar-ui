<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { safeInvoke, setFocusGuard } from "../core/tauri";

  export interface AppSettingsView {
    theme: "classic" | "instrument";
    autostart: boolean;
    ai_quota_alerts: boolean;
    has_openrouter_key: boolean;
    openrouter_key_masked: string | null;
  }

  interface Props {
    theme: "classic" | "instrument";
    aiQuotaAlerts: boolean;
    miniMode: boolean;
    onThemeChange: (theme: "classic" | "instrument") => void;
    onAlertsChange: (enabled: boolean) => void;
    onToggleMini: () => void;
    onFocusChange: (focused: boolean) => void;
    onKeyChange?: (hasKey: boolean) => void;
  }

  let {
    theme,
    aiQuotaAlerts,
    miniMode,
    onThemeChange,
    onAlertsChange,
    onToggleMini,
    onFocusChange,
    onKeyChange = () => {},
  }: Props = $props();

  let apiKeyInput = $state("");
  let autostart = $state(false);
  let maskedKey = $state<string | null>(null);
  let savedBanner = $state(false);
  let saveError = $state(false);
  let savingKey = $state(false);
  let keyStatus = $state<"idle" | "saved" | "error">("idle");
  let bannerTimer: ReturnType<typeof setTimeout> | null = null;
  let keyTimer: ReturnType<typeof setTimeout> | null = null;

  onMount(async () => {
    try {
      const cfg = await safeInvoke<AppSettingsView>("get_settings");
      if (cfg) {
        autostart = cfg.autostart;
        maskedKey = cfg.openrouter_key_masked;
        onThemeChange(cfg.theme);
        onAlertsChange(cfg.ai_quota_alerts);
        onKeyChange(cfg.has_openrouter_key);
      }
    } catch {
      // Ignore outside Tauri
    }
  });

  async function savePreferences(
    nextTheme: "classic" | "instrument" = theme,
    nextAlerts: boolean = aiQuotaAlerts,
    nextAutostart: boolean = autostart
  ) {
    const previousTheme = theme;
    const previousAlerts = aiQuotaAlerts;
    const previousAutostart = autostart;
    saveError = false;
    onThemeChange(nextTheme);
    onAlertsChange(nextAlerts);
    autostart = nextAutostart;
    try {
      const updated = await safeInvoke<AppSettingsView>("save_settings", {
        theme: nextTheme,
        autostart: nextAutostart,
        aiQuotaAlerts: nextAlerts,
        openrouterApiKey: null,
      });
      if (!updated) throw new Error("save failed");
      maskedKey = updated.openrouter_key_masked;
      onKeyChange(updated.has_openrouter_key);
      savedBanner = true;
      if (bannerTimer) clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => (savedBanner = false), 1500);
    } catch {
      onThemeChange(previousTheme);
      onAlertsChange(previousAlerts);
      autostart = previousAutostart;
      saveError = true;
    }
  }

  async function saveKey() {
    const value = apiKeyInput.trim();
    if (!value) {
      keyStatus = "error";
      return;
    }
    if (savingKey) return;
    savingKey = true;
    keyStatus = "idle";
    try {
      const updated = await safeInvoke<AppSettingsView>("save_settings", {
        theme,
        autostart,
        aiQuotaAlerts,
        openrouterApiKey: value,
      });
      if (!updated) throw new Error("save failed");
      maskedKey = updated.openrouter_key_masked;
      onKeyChange(updated.has_openrouter_key);
      apiKeyInput = "";
      keyStatus = "saved";
      if (keyTimer) clearTimeout(keyTimer);
      keyTimer = setTimeout(() => (keyStatus = "idle"), 1800);
    } catch {
      keyStatus = "error";
    } finally {
      savingKey = false;
    }
  }

  onDestroy(() => {
    if (bannerTimer) clearTimeout(bannerTimer);
    if (keyTimer) clearTimeout(keyTimer);
    onFocusChange(false);
    void setFocusGuard(false);
  });
</script>

<section class="settings-panel">
  <div class="head-row">
    <span class="caption">SETTINGS</span>
    <div class="head-actions">
      {#if saveError}
        <span class="saved-tag error" role="status" aria-live="polite">Save failed</span>
      {:else if savedBanner}
        <span class="saved-tag">Saved</span>
      {/if}
      <button
        type="button"
        class="mini-btn"
        class:lit={aiQuotaAlerts}
        role="switch"
        aria-checked={aiQuotaAlerts}
        onclick={() => void savePreferences(theme, !aiQuotaAlerts)}
      >
        Alerts: {aiQuotaAlerts ? "On" : "Off"}
      </button>
      <button
        type="button"
        class="mini-btn"
        class:lit={autostart}
        role="switch"
        aria-checked={autostart}
        onclick={() => void savePreferences(theme, aiQuotaAlerts, !autostart)}
      >
        Autostart: {autostart ? "On" : "Off"}
      </button>
      <button
        type="button"
        class="mini-btn"
        class:lit={miniMode}
        role="switch"
        aria-checked={miniMode}
        onclick={onToggleMini}
      >
        Mini: {miniMode ? "On" : "Off"}
      </button>
    </div>
  </div>

  <div class="setting-row">
    <span class="label">Theme</span>
    <div class="seg">
      <button
        type="button"
        class:active={theme === "classic"}
        aria-pressed={theme === "classic"}
        onclick={() => void savePreferences("classic")}
      >
        Classic
      </button>
      <button
        type="button"
        class:active={theme === "instrument"}
        aria-pressed={theme === "instrument"}
        onclick={() => void savePreferences("instrument")}
      >
        Instrument
      </button>
    </div>
  </div>

  <form
    class="setting-row"
    onsubmit={(e) => {
      e.preventDefault();
      void saveKey();
    }}
  >
    <span class="label" title="Create a key at https://openrouter.ai/keys">OpenRouter Key</span>
    <div class="key-wrap">
      <input
        type="password"
        class="key-input"
        bind:value={apiKeyInput}
        oninput={() => (keyStatus = "idle")}
        title="Create a key at https://openrouter.ai/keys"
        onfocus={() => {
          onFocusChange(true);
          void setFocusGuard(true);
        }}
        onblur={() => {
          onFocusChange(false);
          void setFocusGuard(false);
        }}
        placeholder={maskedKey ? `Configured (${maskedKey})` : "sk-or-v1-..."}
      />
      <button
        type="submit"
        class="save-pill"
        class:error={keyStatus === "error"}
        class:saved={keyStatus === "saved"}
        disabled={!apiKeyInput.trim() || savingKey}
      >
        {savingKey
          ? "Saving…"
          : keyStatus === "saved"
            ? "Saved"
            : keyStatus === "error"
              ? "Retry"
              : "Save"}
      </button>
    </div>
  </form>
  <div class="key-hint">Create one at openrouter.ai/keys</div>
</section>

<style>
  .settings-panel {
    width: 100%;
    height: 140px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 10px;
  }

  .head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .caption {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-dim);
    letter-spacing: 0.03em;
  }

  .head-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .saved-tag {
    font-size: 11px;
    font-weight: 600;
    color: var(--status-green);
  }

  .saved-tag.error {
    color: var(--status-red);
  }

  .mini-btn {
    border: 0;
    height: 22px;
    padding: 0 10px;
    border-radius: var(--r-pill);
    background: var(--surface-card-strong);
    color: var(--ink-dim);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }

  .mini-btn:hover {
    color: var(--ink-primary);
  }

  .mini-btn.lit {
    background: rgba(48, 209, 88, 0.16);
    border: 1px solid rgba(48, 209, 88, 0.4);
    color: var(--status-green);
  }

  .setting-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--surface-card);
    border-radius: var(--r-row);
    padding: 7px 12px;
  }

  .label {
    font-size: 12px;
    font-weight: 600;
    color: var(--ink-primary);
    flex-shrink: 0;
  }

  .seg {
    display: flex;
    gap: 4px;
  }

  .seg button {
    border: 0;
    height: 24px;
    padding: 0 10px;
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--ink-dim);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }

  .seg button.active {
    background: var(--surface-selected);
    color: var(--ink-primary);
  }

  .key-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
    max-width: 280px;
  }

  .key-input {
    flex: 1;
    min-width: 0;
    height: 26px;
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid var(--border-input-rest);
    border-radius: 8px;
    padding: 0 8px;
    color: var(--ink-primary);
    font-family: var(--font-mono);
    font-size: 11px;
    outline: none;
    user-select: text;
  }

  .key-input:focus {
    border-color: var(--accent);
  }

  .key-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .save-pill {
    border: 0;
    height: 26px;
    padding: 0 12px;
    border-radius: var(--r-pill);
    background: var(--accent-fill);
    color: var(--on-accent);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
  }

  .save-pill:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .save-pill.error {
    background: var(--status-red);
  }

  .save-pill.saved {
    background: var(--status-green);
    color: #000000;
  }

  .key-hint {
    font-size: 11px;
    color: var(--ink-faint);
    text-align: right;
    margin-top: -6px;
  }
</style>
