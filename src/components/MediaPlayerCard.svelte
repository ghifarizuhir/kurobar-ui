<script lang="ts">
  import Icon from "./Icon.svelte";
  import MiniSlider from "./MiniSlider.svelte";

  export interface MediaSnapshot {
    has_media: boolean;
    playing: boolean;
    title: string;
    artist: string;
    source_app: string;
    art_url?: string;
    position_secs: number;
    duration_secs: number;
    shuffle: boolean;
    repeat: boolean;
  }

  interface Props {
    media: MediaSnapshot;
    onAction: (action: string, positionSecs?: number) => void;
    onDraggingChange?: (dragging: boolean) => void;
  }

  let { media, onAction, onDraggingChange }: Props = $props();
  let imgFailed = $state(false);

  $effect(() => {
    void media.art_url;
    imgFailed = false;
  });

  function fmtTime(secs: number): string {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }
</script>

<section class="media-card">
  {#if !media.has_media}
    <div class="empty-media">
      <div class="art-box empty">
        <Icon name="play" size={18} />
      </div>
      <div class="empty-copy">
        <div class="title">No media is playing</div>
        <div class="artist">Start playback in Spotify, YouTube, or another media app.</div>
      </div>
    </div>
  {:else}
    <div class="top-row">
      <div class="art-box">
        {#if media.art_url && !imgFailed}
          <img
            src={media.art_url}
            alt={media.title}
            class="art-img"
            onerror={() => (imgFailed = true)}
          />
        {:else}
          <Icon name={media.playing ? "play" : "pause"} size={20} />
        {/if}
      </div>
      <div class="meta">
        <div class="title">{media.title}</div>
        <div class="artist">{media.artist || "Unknown artist"}</div>
        <div class="app">
          <span class="live-dot" class:playing={media.playing}></span>
          <span>{media.source_app || "Media app"}</span>
        </div>
      </div>
    </div>

    <div class="timeline-row">
      <span class="ts tnum">{fmtTime(media.position_secs)}</span>
      <MiniSlider
        value={media.position_secs}
        max={Math.max(1, media.duration_secs)}
        label="Seek"
        onChange={(pos) => onAction("seek", pos)}
        {onDraggingChange}
      />
      <span class="ts right tnum">{fmtTime(media.duration_secs)}</span>
    </div>

    <div class="transport">
      <button
        type="button"
        class="tbtn sm"
        class:lit={media.shuffle}
        aria-label="Shuffle"
        onclick={() => onAction("shuffle")}
      >
        <Icon name="shuffle" size={15} />
      </button>
      <button
        type="button"
        class="tbtn md"
        aria-label="Previous"
        onclick={() => onAction("prev")}
      >
        <Icon name="prev" size={17} />
      </button>
      <button
        type="button"
        class="tbtn lg"
        aria-label={media.playing ? "Pause" : "Play"}
        onclick={() => onAction("play_pause")}
      >
        <Icon name={media.playing ? "pause" : "play"} size={20} />
      </button>
      <button
        type="button"
        class="tbtn md"
        aria-label="Next"
        onclick={() => onAction("next")}
      >
        <Icon name="next" size={17} />
      </button>
      <button
        type="button"
        class="tbtn sm"
        class:lit={media.repeat}
        aria-label="Repeat"
        onclick={() => onAction("repeat")}
      >
        <Icon name="repeat" size={15} />
      </button>
    </div>
  {/if}
</section>

<style>
  .media-card {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding-top: 2px;
  }

  .empty-media {
    height: 100%;
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .top-row {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .art-box {
    width: 58px;
    height: 58px;
    border-radius: 16px;
    background: linear-gradient(135deg, #3f3f46 0%, #27272a 55%, #18181b 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
  }

  .art-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .art-box.empty {
    opacity: 0.7;
  }

  .meta {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .title {
    font-size: 15.5px;
    font-weight: 700;
    line-height: 1.25;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .artist {
    font-size: 13px;
    font-weight: 500;
    color: #d4d4d8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .app {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 500;
    color: #8e8e93;
    text-transform: capitalize;
  }

  .live-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #52525b;
    flex-shrink: 0;
  }

  .live-dot.playing {
    background: #34d399;
  }

  .timeline-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ts {
    width: 36px;
    font-size: 11px;
    font-weight: 500;
    color: #8e8e93;
    flex-shrink: 0;
  }

  .ts.right {
    text-align: right;
  }

  .transport {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
  }

  .tbtn {
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #f4f4f5;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 150ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms ease;
  }

  .tbtn.sm {
    width: 36px;
    height: 36px;
    color: #8e8e93;
  }

  .tbtn.sm:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.08);
  }

  .tbtn.sm.lit {
    color: #34d399;
    background: rgba(52, 211, 153, 0.12);
  }

  .tbtn.md {
    width: 40px;
    height: 40px;
    background: #27272a;
    color: #f4f4f5;
  }

  .tbtn.md:hover {
    background: #323236;
  }

  .tbtn.lg {
    width: 44px;
    height: 44px;
    background: #ffffff;
    color: #09090b;
  }

  .tbtn.lg:hover {
    background: #f4f4f5;
  }

  .tbtn:active {
    transform: scale(0.92);
  }
</style>
