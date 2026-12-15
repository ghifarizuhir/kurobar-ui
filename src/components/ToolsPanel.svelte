<script lang="ts">
  import Icon from "./Icon.svelte";

  interface Props {
    onSelectTool: (tool: "ai" | "settings") => void;
    onOpenHub: () => void;
  }

  let { onSelectTool, onOpenHub }: Props = $props();
</script>

<section class="tools-panel" aria-label="More tools">
  <span class="caption">MORE</span>

  <button type="button" class="tool-row" onclick={() => onSelectTool("ai")}>
    <span class="icon"><Icon name="sparkles-ai" size={15} /></span>
    <span class="texts">
      <span class="title">AI Usage</span>
      <span class="sub">Usage limits and active sessions</span>
    </span>
    <span class="chevron" aria-hidden="true">›</span>
  </button>

  <button type="button" class="tool-row" onclick={() => onSelectTool("settings")}>
    <span class="icon"><Icon name="settings" size={15} /></span>
    <span class="texts">
      <span class="title">Settings</span>
      <span class="sub">Voice, theme, and alerts</span>
    </span>
    <span class="chevron" aria-hidden="true">›</span>
  </button>

  <button type="button" class="tool-row" onclick={onOpenHub}>
    <span class="icon"><Icon name="hub" size={15} /></span>
    <span class="texts">
      <span class="title">Open Hub</span>
      <span class="sub">Notes, reminders, and sync</span>
    </span>
    <span class="chevron" aria-hidden="true">›</span>
  </button>
</section>

<style>
  .tools-panel {
    width: 100%;
    height: 140px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .caption {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-dim);
    letter-spacing: 0.03em;
    flex-shrink: 0;
  }

  .tool-row {
    flex: 1;
    min-height: 0;
    padding: 0 10px;
    border: 1px solid transparent;
    border-radius: 10px;
    background: var(--surface-card);
    color: var(--ink-primary);
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: left;
    cursor: pointer;
    transition: background 120ms ease, border-color 120ms ease;
  }

  .tool-row:hover {
    background: var(--surface-hover);
    border-color: var(--hairline);
  }

  .icon {
    width: 24px;
    height: 24px;
    border-radius: 7px;
    background: var(--surface-card-strong);
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .texts {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .title {
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
  }

  .sub {
    font-size: 11px;
    color: var(--ink-faint);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .chevron {
    margin-left: auto;
    font-size: 14px;
    color: var(--ink-faint);
    flex-shrink: 0;
  }
</style>
