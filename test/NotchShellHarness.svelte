<script lang="ts">
  import NotchShell from "../src/components/NotchShell.svelte";
  import type { NotchState } from "../src/core/types";

  interface Props {
    notchState?: NotchState;
    onStateChange: (state: NotchState) => void;
    onAction: () => void;
  }

  let { notchState = "expanded", onStateChange, onAction }: Props = $props();
</script>

<NotchShell {notchState} {onStateChange}>
  <button type="button" onclick={onAction}>Inside action</button>
</NotchShell>
