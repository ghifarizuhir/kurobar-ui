<script lang="ts">
  import { onMount, tick } from "svelte";
  import Icon, { type IconName } from "./Icon.svelte";

  export type ActiveTool = "home" | "media" | "notes" | "reminders" | "ai" | "settings";

  interface Props {
    clock: string;
    dateLabel: string;
    activeTool: ActiveTool;
    onSelectTool: (tool: ActiveTool) => void;
    onOpenHub?: () => void;
    keyboardMode?: boolean;
  }

  let {
    clock,
    dateLabel,
    activeTool,
    onSelectTool,
    onOpenHub,
    keyboardMode = false
  }: Props = $props();

  const primary: { id: "home" | "media" | "notes" | "reminders"; icon: IconName; label: string }[] = [
    { id: "home", icon: "bot", label: "Agent" },
    { id: "media", icon: "music", label: "Media" },
    { id: "notes", icon: "notes", label: "Notes" },
    { id: "reminders", icon: "bell-reminder", label: "Reminders" }
  ];

  const overflow: { id: "ai" | "settings"; icon: IconName; label: string }[] = [
    { id: "ai", icon: "sparkles-ai", label: "AI Usage" },
    { id: "settings", icon: "settings", label: "Settings" }
  ];

  let menuOpen = $state(false);
  let overflowRoot = $state<HTMLElement | null>(null);
  let navEl = $state<HTMLElement | null>(null);
  let triggerEl = $state<HTMLButtonElement | null>(null);
  let focusIndex = $state(0);

  let overflowActive = $derived(activeTool === "ai" || activeTool === "settings");

  $effect(() => {
    const index = primary.findIndex((tool) => tool.id === activeTool);
    focusIndex = index >= 0 ? index : 4;
  });

  $effect(() => {
    if (!keyboardMode) return;
    const target = navEl?.querySelector<HTMLElement>('.icon-btn[tabindex="0"]');
    target?.focus();
  });

  function menuItems() {
    return Array.from(
      overflowRoot?.querySelectorAll<HTMLButtonElement>(".menu-item") ?? []
    );
  }

  function focusMenuItem(index: number) {
    menuItems()[index]?.focus();
  }

  function closeMenu(returnFocus = false) {
    menuOpen = false;
    if (returnFocus) triggerEl?.focus();
  }

  function pick(tool: ActiveTool) {
    menuOpen = false;
    onSelectTool(tool);
    triggerEl?.focus();
  }

  function openHub() {
    menuOpen = false;
    onOpenHub?.();
    triggerEl?.focus();
  }

  async function toggleMenu(event: MouseEvent) {
    event.stopPropagation();
    menuOpen = !menuOpen;
    if (!menuOpen) return;
    await tick();
    focusMenuItem(0);
  }

  function handleMenuKey(event: KeyboardEvent) {
    const items = menuItems();
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = index;

    if (event.key === "ArrowDown") {
      next = index < 0 ? 0 : (index + 1) % items.length;
    } else if (event.key === "ArrowUp") {
      next = index <= 0 ? items.length - 1 : index - 1;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = items.length - 1;
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    } else if (event.key === "Tab") {
      closeMenu(false);
      return;
    } else {
      return;
    }

    event.preventDefault();
    items[next]?.focus();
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

  function handleDocClick(event: MouseEvent) {
    if (!menuOpen) return;
    const target = event.target;
    if (target instanceof Node && overflowRoot?.contains(target)) return;
    menuOpen = false;
  }

  onMount(() => {
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  });
</script>

<header class="expanded-header">
  <span class="clock tnum" aria-label={`Time ${clock}, ${dateLabel}`}>{clock} · {dateLabel}</span>

  <div
    class="tool-bar"
    aria-label="Notch Tools"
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

    <div class="overflow" bind:this={overflowRoot}>
      <button
        type="button"
        class="icon-btn"
        class:active={overflowActive}
        class:menu-open={menuOpen}
        aria-label="More tools"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        data-label="More"
        bind:this={triggerEl}
        tabindex={focusIndex === 4 ? 0 : -1}
        onfocus={() => (focusIndex = 4)}
        onclick={toggleMenu}
      >
        <Icon name="more" size={15} />
      </button>

      {#if menuOpen}
        <div
          class="menu"
          role="menu"
          aria-label="More tools"
          tabindex="-1"
          onkeydown={handleMenuKey}
        >
          {#each overflow as tool (tool.id)}
            <button
              type="button"
              class="menu-item"
              class:active={activeTool === tool.id}
              role="menuitemradio"
              aria-checked={activeTool === tool.id}
              tabindex="-1"
              onclick={() => pick(tool.id)}
            >
              <Icon name={tool.icon} size={14} />
              <span>{tool.label}</span>
              {#if activeTool === tool.id}
                <Icon name="check" size={12} />
              {/if}
            </button>
          {/each}
          <div class="menu-sep" role="separator"></div>
          <button
            type="button"
            class="menu-item"
            role="menuitem"
            tabindex="-1"
            onclick={openHub}
          >
            <Icon name="hub" size={14} />
            <span>Open Hub</span>
          </button>
        </div>
      {/if}
    </div>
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

  .icon-btn:hover::after,
  .icon-btn:focus-visible::after {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }

  .icon-btn.menu-open::after {
    content: none;
  }

  .icon-btn:focus-visible,
  .menu-item:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .overflow {
    position: relative;
  }

  .menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    width: 172px;
    padding: 4px;
    border-radius: 12px;
    background: var(--panel-bg);
    border: 1px solid var(--hairline);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
    z-index: 20;
  }

  .menu-item {
    width: 100%;
    height: 30px;
    padding: 0 8px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ink-dim);
    font-family: var(--font-sans);
    font-size: 11.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    text-align: left;
  }

  .menu-item:hover {
    background: var(--surface-hover);
    color: var(--ink-primary);
  }

  .menu-item.active {
    background: var(--surface-selected);
    color: var(--ink-primary);
  }

  .menu-item span {
    flex: 1;
  }

  .menu-sep {
    height: 1px;
    margin: 4px 6px;
    background: var(--hairline);
  }
</style>
