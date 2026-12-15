<script lang="ts">
  import Icon, { type IconName } from "./Icon.svelte";

  export type ActiveTool =
    | "home"
    | "media"
    | "notes"
    | "reminders"
    | "widgets"
    | "ai"
    | "settings"
    | "more";

  interface Props {
    clock: string;
    dateLabel: string;
    activeTool: ActiveTool;
    onSelectTool: (tool: ActiveTool) => void;
    keyboardMode?: boolean;
  }

  let { clock, dateLabel, activeTool, onSelectTool, keyboardMode = false }: Props = $props();

  const primary: {
    id: "home" | "media" | "notes" | "reminders" | "widgets";
    icon: IconName;
    label: string;
  }[] = [
    { id: "home", icon: "bot", label: "Agent" },
    { id: "media", icon: "music", label: "Media" },
    { id: "notes", icon: "notes", label: "Notes" },
    { id: "reminders", icon: "bell-reminder", label: "Reminders" },
    { id: "widgets", icon: "widgets", label: "Widgets" }
  ];

  let navEl = $state<HTMLElement | null>(null);
  let focusIndex = $state(0);

  let overflowActive = $derived(
    activeTool === "ai" || activeTool === "settings" || activeTool === "more"
  );
  let overflowIcon = $derived<IconName>(
    activeTool === "ai" ? "sparkles-ai" : activeTool === "settings" ? "settings" : "more"
  );
  let overflowLabel = $derived(
    activeTool === "ai" ? "AI Usage" : activeTool === "settings" ? "Settings" : "More"
  );

  $effect(() => {
    const index = primary.findIndex((tool) => tool.id === activeTool);
    focusIndex = index >= 0 ? index : primary.length;
  });

  $effect(() => {
    if (!keyboardMode) return;
    navEl?.querySelector<HTMLElement>('.icon-btn[tabindex="0"]')?.focus();
  });

  function pick(tool: ActiveTool) {
    onSelectTool(tool);
  }

  function handleNavKey(event: KeyboardEvent) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(
      navEl?.querySelectorAll<HTMLButtonElement>(".icon-btn") ?? []
    );
    if (!buttons.length) return;

    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let next = index;
    if (event.key === "ArrowRight") {
      next = index < 0 ? 0 : (index + 1) % buttons.length;
    } else if (event.key === "ArrowLeft") {
      next = index <= 0 ? buttons.length - 1 : index - 1;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = buttons.length - 1;
    }

    event.preventDefault();
    buttons[next]?.focus();
  }
</script>

<header class="expanded-header">
  <span class="clock tnum" aria-label={`Time ${clock}, ${dateLabel}`}>{clock} · {dateLabel}</span>

  <div
    class="tool-bar"
    aria-label="Notch tools"
    role="toolbar"
    tabindex="-1"
    bind:this={navEl}
    onkeydown={handleNavKey}
  >
    {#each primary as tool, i (tool.id)}
      <button
        type="button"
        class="icon-btn"
        class:active={activeTool === tool.id}
        aria-label={tool.label}
        aria-pressed={activeTool === tool.id}
        data-label={tool.label}
        tabindex={focusIndex === i ? 0 : -1}
        onfocus={() => (focusIndex = i)}
        onclick={() => pick(tool.id)}
      >
        <Icon name={tool.icon} size={15} />
      </button>
    {/each}

    <button
      type="button"
      class="icon-btn no-tooltip"
      class:active={overflowActive}
      aria-label="More tools"
      aria-pressed={overflowActive}
      data-label={overflowLabel}
      tabindex={focusIndex === primary.length ? 0 : -1}
      onfocus={() => (focusIndex = primary.length)}
      onclick={() => pick("more")}
    >
      <Icon name={overflowIcon} size={15} />
    </button>
  </div>
</header>

<style>
  .expanded-header {
    width: 100%;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .clock {
    color: var(--ink-dim);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
  }

  .tool-bar {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .icon-btn {
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: var(--r-icon-btn);
    background: transparent;
    color: var(--ink-dim);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    flex-shrink: 0;
    transition: background-color 120ms ease, transform 120ms ease, color 120ms ease;
  }

  .icon-btn:hover {
    background: var(--surface-card-strong);
    color: var(--ink-primary);
  }

  .icon-btn.active {
    background: var(--surface-selected);
    color: var(--ink-primary);
  }

  .icon-btn.active::before {
    content: "";
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 2px;
    height: 2px;
    border-radius: 1px;
    background: var(--accent);
  }

  .icon-btn:active {
    transform: scale(0.86);
  }

  .icon-btn::after {
    content: attr(data-label);
    position: absolute;
    top: calc(100% + 5px);
    left: 50%;
    transform: translateX(-50%) translateY(-2px);
    padding: 3px 7px;
    border-radius: 6px;
    background: var(--surface-card-strong);
    border: 1px solid var(--hairline);
    color: var(--ink-primary);
    font-family: var(--font-sans);
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transition: opacity 120ms ease, transform 120ms ease;
    z-index: 10;
  }

  .icon-btn:hover::after {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }

  .icon-btn.no-tooltip::after {
    content: none;
  }

  .icon-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
</style>
