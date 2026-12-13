<script lang="ts">
  import TaskBanner from "../src/components/TaskBanner.svelte";

  interface Props {
    onShellClick: () => void;
    onPrimary?: () => void;
  }

  let { onShellClick, onPrimary = () => {} }: Props = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
<div class="shell" role="presentation" onclick={onShellClick}>
  <TaskBanner
    title="Standup"
    subtitle="Reminder · 09:00"
    {onPrimary}
    onSecondary={() => {}}
  />
</div>
