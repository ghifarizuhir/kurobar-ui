<script lang="ts">
  import type { Snippet } from "svelte";
  import ExpandedHeader, { type ActiveTool } from "./ExpandedHeader.svelte";
  import type {
    BatterySnapshot,
    BluetoothDevice,
    VolumeSnapshot,
  } from "./StatusFooter.svelte";

  interface Props {
    clock: string;
    dateLabel: string;
    activeTool: ActiveTool;
    onSelectTool: (tool: ActiveTool) => void;
    onOpenHub?: () => void;
    shelfCount?: number;
    onOpenShelf?: () => void;
    keyboardMode?: boolean;
    battery?: BatterySnapshot;
    bluetooth?: BluetoothDevice[];
    volume?: VolumeSnapshot;
    onVolumeChange?: (percent: number) => void;
    onToggleMute?: () => void;
    onDraggingChange?: (dragging: boolean) => void;
    collapsing?: boolean;
    children?: Snippet;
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
    collapsing = false,
    children,
  }: Props = $props();
</script>

<div class="expanded-shell" class:collapsing>
  <div class="shell-chrome header-chrome">
    <ExpandedHeader
      {clock}
      {dateLabel}
      {activeTool}
      {onSelectTool}
      {onOpenHub}
      {shelfCount}
      {onOpenShelf}
      {keyboardMode}
    />
  </div>

  <div class="main-stage">
    <div class="stage-panel">
      {@render children?.()}
    </div>
  </div>
</div>

<style>
  .expanded-shell {
    width: 100%;
    height: 100%;
    padding: 10px 20px 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    transition:
      opacity 90ms ease-out,
      transform 90ms ease-out;
  }

  .expanded-shell.collapsing {
    opacity: 0;
    transform: translate3d(0, 4px, 0);
  }

  .shell-chrome {
    animation: content-rise 160ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .header-chrome {
    position: relative;
    z-index: 30;
  }

  .main-stage {
    flex: 1;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: content-rise 160ms cubic-bezier(0.22, 1, 0.36, 1) 50ms both;
  }

  .stage-panel {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    animation: stage-crossfade 130ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes content-rise {
    from {
      opacity: 0;
      transform: translate3d(0, 6px, 0);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @keyframes stage-crossfade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
</style>
