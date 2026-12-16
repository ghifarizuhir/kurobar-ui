<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import VectorBot, { type BotState } from "./VectorBot.svelte";
  import { safeInvoke, safeListen } from "../core/tauri";

  interface VoiceReply {
    state: BotState;
    transcript: string;
    reply: string;
    action_taken: string | null;
  }

  interface Props {
    active?: boolean;
    autoListenNonce?: number;
    onAutoListenConsumed?: () => void;
    onDataMutated?: () => void;
    hasOpenrouterKey?: boolean | null;
    onAddKey?: () => void;
    onTypeInstead?: () => void;
    /** Landing demos drive the bot directly; the app leaves these unset. */
    demoState?: BotState;
    demoCopy?: string;
  }

  let {
    active = true,
    autoListenNonce = 0,
    onAutoListenConsumed,
    onDataMutated,
    hasOpenrouterKey = true,
    onAddKey = () => {},
    onTypeInstead = () => {},
    demoState,
    demoCopy
  }: Props = $props();

  // Demo mode seeds the bot once; the app leaves it unset and Tauri drives it.
  // svelte-ignore state_referenced_locally
  let botState = $state<BotState>(demoState ?? "idle");
  let transcript = $state("");
  let voiceError = $state("");
  let replyText = $state("");
  let lookX = $state(0);
  let lookY = $state(0);

  let idlePrompt = $derived(
    hasOpenrouterKey === null
      ? "Checking voice setup…"
      : hasOpenrouterKey
        ? "Ask me for status, quotas, or quick voice actions."
        : "Voice requires an OpenRouter key. Add one in Hub Settings."
  );

  let unlistenVoice: (() => void) | null = null;
  let speakTimer: ReturnType<typeof setTimeout> | null = null;
  let listenStartedAt = 0;

  function handleMouseMove(e: MouseEvent) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    lookX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    lookY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
  }

  function speakTts(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.05;
    utter.onend = () => {
      if (botState === "speaking") botState = "idle";
    };
    window.speechSynthesis.speak(utter);
  }

  async function startListening() {
    if (!hasOpenrouterKey) {
      transcript = "";
      voiceError = "";
      return;
    }
    listenStartedAt = performance.now();
    botState = "listening";
    voiceError = "";
    transcript = "Listening… release or click to send";
    try {
      await safeInvoke("voice_start_listening");
    } catch {
      botState = "idle";
      transcript = "";
      voiceError = "Microphone unavailable. Check your audio input device.";
    }
  }

  async function stopAndSendAudio() {
    if (botState !== "listening") return;
    botState = "thinking";
    transcript = "Processing…";
    try {
      const res = await safeInvoke<VoiceReply>("voice_stop_and_send");
      if (res) {
        if (res.action_taken === "cancelled") {
          replyText = "";
          transcript = "Cancelled.";
          botState = "idle";
          return;
        }
        if (res.action_taken === "empty_audio") {
          replyText = "";
          transcript = "I couldn't hear you. Try again.";
          botState = "idle";
          return;
        }
        if (res.action_taken === "openrouter_error") {
          replyText = "";
          transcript = "";
          voiceError = res.reply || "Voice failed. Check your OpenRouter key in Settings.";
          botState = "idle";
          return;
        }
        voiceError = "";
        transcript = res.transcript ? `“${res.transcript}”` : transcript;
        replyText = res.reply;
        botState = res.state;
        if (res.action_taken === "reminder_added" || res.action_taken === "note_saved") {
          onDataMutated?.();
        }
      } else {
        botState = "idle";
      }
    } catch {
      botState = "idle";
      transcript = "";
      voiceError = "Voice failed. Try again.";
    }
  }

  async function stopBargeIn() {
    if (speakTimer) clearTimeout(speakTimer);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    try {
      await safeInvoke("voice_stop_barge_in");
    } catch {
      // Ignore
    }
    botState = "idle";
  }

  onMount(async () => {
    unlistenVoice = await safeListen<BotState>("voice-state", (s) => {
      botState = s;
    });
  });

  $effect(() => {
    if (demoState) botState = demoState;
  });

  $effect(() => {
    if (autoListenNonce > 0 && active && botState === "idle") {
      onAutoListenConsumed?.();
      if (!hasOpenrouterKey) {
        transcript = "";
        return;
      }
      void startListening();
    }
  });

  onDestroy(() => {
    if (speakTimer) clearTimeout(speakTimer);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (botState !== "idle") {
      void safeInvoke("voice_cancel");
    }
    unlistenVoice?.();
  });
</script>

<section class="voice-stage" role="presentation" onmousemove={handleMouseMove}>
  <VectorBot {botState} {active} {lookX} {lookY} />

  <div class="controls">
    <div class="copy" aria-live="polite">{demoCopy ?? (voiceError || (botState === "speaking" && replyText ? replyText : transcript || idlePrompt))}</div>

    <div class="action-row">
      {#if hasOpenrouterKey === null}
        <span class="checking" aria-hidden="true">Checking…</span>
      {:else if !hasOpenrouterKey}
        <button type="button" class="voice-pill primary" onclick={onAddKey}>
          <span>Add key</span>
        </button>
      {:else if botState === "idle"}
        <button
          type="button"
          class="voice-pill"
          onpointerdown={() => void startListening()}
          onpointerup={() => {
            if (performance.now() - listenStartedAt >= 350) {
              void stopAndSendAudio();
            }
          }}
        >
          <span class="dot blue"></span>
          <span>Hold or click to talk</span>
        </button>
      {:else if botState === "listening"}
        <button
          type="button"
          class="voice-pill primary"
          onclick={() => void stopAndSendAudio()}
        >
          <span class="dot white"></span>
          <span>Release to send</span>
        </button>
      {:else if botState === "thinking"}
        <button type="button" class="voice-pill" onclick={stopBargeIn}>
          <span class="dot violet"></span>
          <span>Cancel</span>
        </button>
      {:else if botState === "speaking"}
        <button type="button" class="voice-pill" onclick={stopBargeIn}>
          <span>Stop speaking</span>
        </button>
      {:else}
        <button type="button" class="voice-pill primary" onclick={() => speakTts(transcript)}>
          <span>Speak</span>
        </button>
      {/if}
    </div>
  </div>
</section>

<style>
  .voice-stage {
    width: 100%;
    height: 100%;
    padding: 0 4px;
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .controls {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 14px;
  }

  .copy {
    font-size: 14.5px;
    font-weight: 500;
    color: #e4e4e7;
    letter-spacing: -0.01em;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .action-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .voice-pill {
    height: 42px;
    padding: 0 20px;
    border-radius: 999px;
    border: 0;
    background: #ffffff;
    color: #09090b;
    font-family: var(--font-sans);
    font-size: 13.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease;
  }

  .voice-pill:hover {
    background: #f4f4f5;
  }

  .voice-pill:active {
    transform: scale(0.96);
  }

  .voice-pill.primary {
    background: #7dd3fc;
    color: #09090b;
  }

  .voice-pill.primary:hover {
    background: #bae6fd;
  }

  .checking {
    font-size: 12px;
    color: var(--ink-faint);
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .dot.blue {
    background: #0a84ff;
  }
  .dot.white {
    background: #09090b;
  }
  .dot.violet {
    background: var(--bot-thinking);
  }
</style>
