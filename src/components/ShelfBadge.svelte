<script lang="ts">
  import Icon from "./Icon.svelte";

  interface Props {
    count: number;
    onOpen: () => void;
  }

  let { count, onOpen }: Props = $props();

  const label = $derived(`Open shelf, ${count} ${count === 1 ? "item" : "items"}`);
</script>

<button
  type="button"
  class="shelf-badge"
  aria-label={label}
  onclick={(event) => {
    event.stopPropagation();
    onOpen();
  }}
>
  <Icon name="shelf" size={13} />
  <span class="count tnum" aria-hidden="true">{count > 9 ? "9+" : count}</span>
</button>

<style>
  .shelf-badge {
    position: relative;
    width: 18px;
    height: 18px;
    padding: 0;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--ink-dim);
    display: inline-grid;
    place-items: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: color 120ms ease, background 120ms ease;
  }

  .shelf-badge:hover {
    color: var(--ink-primary);
    background: var(--surface-hover);
  }

  .shelf-badge:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  .count {
    position: absolute;
    top: -4px;
    right: -5px;
    min-width: 12px;
    height: 12px;
    padding: 0 2px;
    border-radius: 6px;
    background: var(--accent-fill);
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    line-height: 12px;
    text-align: center;
  }
</style>
