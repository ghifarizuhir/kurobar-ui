<script lang="ts">
  import Icon, { type IconName } from "./Icon.svelte";

  export type ActiveTool =
    | "home"
    | "media"
    | "pomodoro"
    | "shelf";

  interface Props {
    clock: string;
    dateLabel: string;
    activeTool: ActiveTool;
    onSelectTool: (tool: ActiveTool) => void;
    onOpenHub?: () => void;
    shelfCount?: number;
    onOpenShelf?: () => void;
    keyboardMode?: boolean;
  }

  let {
    clock,
    dateLabel,
    activeTool,
    onSelectTool,
    onOpenHub,
    shelfCount = 0,
    onOpenShelf,
    keyboardMode = false,
  }: Props = $props();

  const shelfLabel = $derived(
    shelfCount > 0
      ? `Open shelf, ${shelfCount} ${shelfCount === 1 ? "item" : "items"}`
      : "Open shelf"
  );

  const primary: {
    id: "home" | "media" | "pomodoro";
    icon: IconName;
    label: string;
  }[] = [
    { id: "home", icon: "bot", label: "Agent" },
    { id: "media", icon: "music", label: "Media" },
    { id: "pomodoro", icon: "timer", label: "Pomodoro" }
  ];

  let navEl = $state<HTMLElement | null>(null);
  let focusIndex = $state(0);

  $effect(() => {
    if (activeTool === "shelf") {
      focusIndex = primary.length;
      return;
    }
    const index = primary.findIndex((tool) => tool.id === activeTool);
    focusIndex = index >= 0 ? index : 0;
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
      class="icon-btn"
      class:active={activeTool === "shelf"}
      aria-label={shelfLabel}
      aria-pressed={activeTool === "shelf"}
      data-label="Shelf"
      tabindex={focusIndex === primary.length ? 0 : -1}
      onfocus={() => (focusIndex = primary.length)}
      onclick={() => {
        pick("shelf");
        onOpenShelf?.();
      }}
    >
      <Icon name="shelf" size={15} />
      {#if shelfCount > 0}
        <span class="shelf-count tnum" aria-hidden="true">
          {shelfCount > 9 ? "9+" : shelfCount}
        </span>
      {/if}
    </button>

    <button
      type="button"
      class="icon-btn"
      aria-label="Open Hub"
      data-label="Open Hub"
      tabindex={focusIndex === primary.length + 1 ? 0 : -1}
      onfocus={() => (focusIndex = primary.length + 1)}
      onclick={() => onOpenHub?.()}
    >
      <Icon name="hub" size={15} />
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

  .icon-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .shelf-count {
    position: absolute;
    top: 1px;
    right: 1px;
    min-width: 12px;
    height: 12px;
    padding: 0 3px;
    border-radius: 999px;
    background: var(--accent-fill);
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    line-height: 12px;
    text-align: center;
    pointer-events: none;
  }
</style>
