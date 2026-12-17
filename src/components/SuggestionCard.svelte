<script lang="ts">
  import Icon from "./Icon.svelte";

  interface Props {
    title: string;
    subtitle?: string;
    error?: string;
    canAccept?: boolean;
    acceptLabel?: string;
    onAccept?: () => void;
    onEdit?: () => void;
    onDismiss: () => void;
  }

  let {
    title,
    subtitle = "",
    error = "",
    canAccept = false,
    acceptLabel = "Remind me",
    onAccept,
    onEdit,
    onDismiss,
  }: Props = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="suggestion-card" role="alert" onclick={(event) => event.stopPropagation()}>
  <div class="top">
    <div class="badge">
      <Icon name="sparkles-ai" size={15} />
    </div>
    <div class="texts">
      <div class="title">{title}</div>
      <div class="subtitle tnum" class:error aria-live="polite">{error || subtitle}</div>
    </div>
  </div>

  <div class="actions">
    <button
      type="button"
      class="pill secondary"
      onclick={(event) => {
        event.stopPropagation();
        onDismiss();
      }}
    >
      Dismiss
    </button>
    {#if onEdit}
      <button
        type="button"
        class="pill secondary"
        onclick={(event) => {
          event.stopPropagation();
          onEdit?.();
        }}
      >
        Edit
      </button>
    {/if}
    {#if canAccept && onAccept}
      <button
        type="button"
        class="pill primary"
        onclick={(event) => {
          event.stopPropagation();
          onAccept?.();
        }}
      >
        {acceptLabel}
      </button>
    {/if}
  </div>
</div>

<style>
  .suggestion-card {
    width: 100%;
    height: 100%;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
    animation: card-drop 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes card-drop {
    from {
      opacity: 0;
      transform: translate3d(0, -6px, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  .top {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .badge {
    width: 28px;
    height: 28px;
    border-radius: 14px;
    background: var(--accent);
    color: var(--on-accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .texts {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .title {
    font-size: 13px;
    font-weight: 600;
    color: var(--ink-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .subtitle {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-dim);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .subtitle.error {
    color: var(--status-red);
  }

  .actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
  }

  .pill {
    height: 24px;
    padding: 0 11px;
    border: 0;
    border-radius: var(--r-pill);
    font-family: var(--font-sans);
    font-size: 12px;
    font-weight: 600;
    color: var(--on-accent);
    cursor: pointer;
  }

  .pill.secondary {
    background: var(--surface-pill);
  }

  .pill.primary {
    background: var(--accent-fill);
  }

  .pill:hover {
    opacity: 0.85;
  }

  .pill:active {
    transform: scale(0.94);
  }
</style>
