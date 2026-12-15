<script lang="ts">
  import { onMount } from "svelte";
  import Icon from "./Icon.svelte";
  import { safeInvoke, setFocusGuard } from "../core/tauri";

  export interface ReminderItem {
    id: number;
    title: string;
    due_at: number;
    formatted_due: string;
    status: string;
  }

  interface Props {
    reminders: ReminderItem[];
    onRemindersChange: (items: ReminderItem[]) => void;
    onAskAgent: () => void;
    voiceAvailable?: boolean;
    onFocusChange?: (focused: boolean) => void;
  }

  let {
    reminders,
    onRemindersChange,
    onAskAgent,
    voiceAvailable = true,
    onFocusChange = () => {}
  }: Props = $props();

  let composerText = $state("");
  let adding = $state(false);
  let composerError = $state("");
  let removingId = $state<number | null>(null);
  let rowError = $state("");
  let failedDismissId = $state<number | null>(null);

  onMount(async () => {
    try {
      const list = await safeInvoke<ReminderItem[]>("list_reminders");
      if (list) onRemindersChange(list);
    } catch {
      // Ignore outside Tauri
    }
  });

  async function dismiss(id: number) {
    if (removingId !== null) return;
    removingId = id;
    rowError = "";
    failedDismissId = null;
    try {
      await safeInvoke("dismiss_reminder", { id });
      onRemindersChange(reminders.filter((r) => r.id !== id));
    } catch {
      rowError = "Couldn't dismiss this reminder.";
      failedDismissId = id;
    } finally {
      removingId = null;
    }
  }

  function isSoon(dueAt: number): boolean {
    const diff = dueAt - Math.floor(Date.now() / 1000);
    return diff >= 0 && diff <= 1800;
  }

  function isOverdue(dueAt: number): boolean {
    return dueAt < Math.floor(Date.now() / 1000);
  }

  function handleFocus() {
    onFocusChange(true);
    void setFocusGuard(true);
  }

  function handleBlur() {
    onFocusChange(false);
    void setFocusGuard(false);
  }

  async function addReminder() {
    const input = composerText.trim();
    if (!input || adding) return;
    adding = true;
    composerError = "";
    try {
      const created = await safeInvoke<ReminderItem>("add_reminder", { input });
      if (!created) throw new Error("add failed");
      onRemindersChange([...reminders, created]);
      composerText = "";
    } catch {
      composerError = "Couldn't add this reminder.";
    } finally {
      adding = false;
    }
  }
</script>

<section class="reminders-panel">
  <div class="panel-header">
    <span class="caption">
      {reminders.length > 0 ? `REMINDERS · ${reminders.length} ACTIVE` : "REMINDERS · 0"}
    </span>
    {#if reminders.length > 0 && voiceAvailable}
      <button type="button" class="agent-pill" onclick={onAskAgent} title="Ask Agent to set a reminder">
        <Icon name="mic" size={12} />
        <span>Ask Agent</span>
      </button>
    {/if}
  </div>

  <form
    class="composer"
    onsubmit={(e) => {
      e.preventDefault();
      void addReminder();
    }}
  >
    <input
      type="text"
      class="composer-input"
      placeholder="Remind me… e.g. 20 min review"
      bind:value={composerText}
      onfocus={handleFocus}
      onblur={handleBlur}
    />
    <button
      type="submit"
      class="composer-add"
      aria-label="Add reminder"
      disabled={!composerText.trim() || adding}
    >
      Add
    </button>
  </form>

  {#if composerError}
    <div class="composer-error" role="status" aria-live="polite">{composerError}</div>
  {/if}

  {#if rowError}
    <div class="row-error" role="status" aria-live="polite">
      <span>{rowError}</span>
      {#if failedDismissId !== null}
        <button
          type="button"
          class="row-error-retry"
          onclick={() => void dismiss(failedDismissId as number)}
        >
          Retry
        </button>
      {/if}
    </div>
  {/if}

  {#if reminders.length === 0}
    <div class="empty-card">
      <span class="empty-hint">
        {voiceAvailable
          ? "No active reminders. Type above or ask Agent."
          : "No active reminders. Type above to add one."}
      </span>
      {#if voiceAvailable}
        <button type="button" class="primary-cta" onclick={onAskAgent}>
          <Icon name="mic" size={12} />
          <span>Say a reminder</span>
        </button>
      {/if}
    </div>
  {:else}
    <div class="reminder-list">
      {#each reminders as item (item.id)}
        <div class="reminder-row">
          <div class="row-left">
            <span
              class="due-badge tnum"
              class:soon={isSoon(item.due_at)}
              class:overdue={isOverdue(item.due_at)}
            >{item.formatted_due}</span>
            <span class="row-title">{item.title}</span>
          </div>
          <button
            type="button"
            class="done-btn"
            aria-label="Dismiss reminder"
            title="Dismiss reminder"
            disabled={removingId === item.id}
            onclick={() => dismiss(item.id)}
          >
            <Icon name="check" size={13} />
          </button>
        </div>
      {/each}
    </div>
  {/if}
</section>

<style>
  .reminders-panel {
    width: 100%;
    height: 140px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 22px;
  }

  .caption {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-dim);
    letter-spacing: 0.03em;
  }

  .agent-pill {
    height: 22px;
    padding: 0 8px;
    border-radius: 11px;
    border: 1px solid rgba(10, 132, 255, 0.35);
    background: rgba(10, 132, 255, 0.16);
    color: #64b5ff;
    font-size: 11px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    transition: background 120ms ease, border-color 120ms ease;
  }

  .agent-pill:hover {
    background: rgba(10, 132, 255, 0.26);
    border-color: rgba(10, 132, 255, 0.6);
  }

  .composer {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .composer-input {
    flex: 1;
    min-width: 0;
    height: 28px;
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid var(--border-input-rest);
    border-radius: 8px;
    padding: 0 9px;
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 12px;
  }

  .composer-input::placeholder {
    color: var(--ink-faint);
  }

  .composer-input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .composer-add {
    height: 28px;
    padding: 0 11px;
    border: 0;
    border-radius: 14px;
    background: var(--accent-fill);
    color: #ffffff;
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
  }

  .composer-add:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .composer-error {
    font-size: 11px;
    font-weight: 600;
    color: var(--status-red);
  }

  .empty-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 12px;
  }

  .empty-hint {
    font-size: 12.5px;
    color: rgba(255, 255, 255, 0.55);
    text-align: center;
  }

  .primary-cta {
    height: 26px;
    padding: 0 12px;
    border-radius: 13px;
    border: none;
    background: var(--accent-fill);
    color: #ffffff;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    transition: filter 120ms ease;
  }

  .primary-cta:hover {
    filter: brightness(1.1);
  }

  .reminder-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 6px;
    scrollbar-width: none;
  }

  .reminder-list::-webkit-scrollbar {
    display: none;
  }

  .reminder-row {
    min-height: 38px;
    padding: 7px 12px;
    border-radius: 12px;
    background: var(--surface-card);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-shrink: 0;
  }

  .row-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .due-badge {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.72);
    background: rgba(255, 255, 255, 0.1);
    padding: 3px 8px;
    border-radius: 7px;
    flex-shrink: 0;
  }

  .due-badge.soon {
    color: var(--status-amber);
    background: rgba(255, 159, 10, 0.16);
  }

  .due-badge.overdue {
    color: var(--status-red);
    background: rgba(255, 69, 58, 0.16);
  }

  .row-error {
    min-height: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    font-weight: 600;
    color: var(--status-red);
  }

  .row-error-retry {
    border: 0;
    background: transparent;
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
    flex-shrink: 0;
  }

  .row-title {
    font-size: 13px;
    color: var(--ink-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .done-btn {
    width: 24px;
    height: 24px;
    border-radius: 12px;
    border: none;
    background: rgba(255, 255, 255, 0.08);
    color: var(--ink-dim);
    display: grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 120ms ease, color 120ms ease;
  }

  .done-btn:hover {
    background: rgba(48, 209, 88, 0.22);
    color: var(--status-green);
  }

  .done-btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
