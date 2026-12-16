export type { AiToolQuota } from "./core/widgets";
export { default as BatteryGlyph } from "./components/BatteryGlyph.svelte";
export { default as CaptureOverlay } from "./components/CaptureOverlay.svelte";
export { default as CapturePreview } from "./components/CapturePreview.svelte";
export { default as DropTarget } from "./components/DropTarget.svelte";
export { default as EqualizerBars } from "./components/EqualizerBars.svelte";
export { default as ExpandedHeader } from "./components/ExpandedHeader.svelte";
export type { ActiveTool } from "./components/ExpandedHeader.svelte";
export { default as ExpandedShell } from "./components/ExpandedShell.svelte";
export { default as Icon } from "./components/Icon.svelte";
export type { IconName } from "./components/Icon.svelte";
export { default as IdlePill } from "./components/IdlePill.svelte";
export { default as MediaCompact } from "./components/MediaCompact.svelte";
export { default as MediaPlayerCard } from "./components/MediaPlayerCard.svelte";
export type { MediaSnapshot } from "./components/MediaPlayerCard.svelte";
export { default as MiniSlider } from "./components/MiniSlider.svelte";
export { default as NotchShell } from "./components/NotchShell.svelte";
export { default as NotesPanel } from "./components/NotesPanel.svelte";
export type { NoteItem } from "./components/NotesPanel.svelte";
export { default as QuickPeek } from "./components/QuickPeek.svelte";
export { default as RemindersPanel } from "./components/RemindersPanel.svelte";
export type { ReminderItem } from "./components/RemindersPanel.svelte";
export { default as SettingsPanel } from "./components/SettingsPanel.svelte";
export type { AppSettingsView } from "./components/SettingsPanel.svelte";
export { default as ShelfBadge } from "./components/ShelfBadge.svelte";
export { default as ShelfPanel } from "./components/ShelfPanel.svelte";
export { default as StatusFooter } from "./components/StatusFooter.svelte";
export type {
  BatterySnapshot,
  BluetoothDevice,
  VolumeSnapshot
} from "./components/StatusFooter.svelte";
export { default as TaskBanner } from "./components/TaskBanner.svelte";
export { default as UsageRing } from "./components/UsageRing.svelte";
export { default as VectorBot } from "./components/VectorBot.svelte";
export type { BotState } from "./components/VectorBot.svelte";
export { default as VoiceStage } from "./components/VoiceStage.svelte";
export { default as VolumePeek } from "./components/VolumePeek.svelte";
export { default as WidgetsPanel } from "./components/WidgetsPanel.svelte";

export {
  EXIT_GRACE_MS,
  HOVER_OPEN_MS,
  MINI_HOVER_OPEN_MS,
  NOTCH_GEOMETRY,
  OVERLAY_WIDTH,
  type CaptureReadyPayload,
  type DropValidation,
  type NotchGeometry,
  type NotchState,
  type ShelfItemKind,
  type ShelfItemView,
  type ShelfRow,
  type ShelfStatsView
} from "./core/types";
export {
  reportPerf,
  reportTransition,
  type TransitionMetrics
} from "./core/perf";
export {
  SpringPresets,
  stepSpring,
  type SpringConfig,
  type SpringState
} from "./core/spring";
export {
  hasTauri,
  safeInvoke,
  safeListen,
  setFocusGuard,
  setKeyboardMode
} from "./core/tauri";
export {
  canAcceptDrop,
  canShowShortcutNotice,
  canStartCapture,
  isUtilityState,
  shouldQueueDue
} from "./core/utility";
export {
  physicalRect,
  type PhysicalRect,
  type SelectionRect
} from "./core/selection";
export {
  PENDING_GLANCE_TTL_MS,
  clampWidgetIndex,
  dayOffsetLabel,
  defaultWidgetsConfig,
  formatTemperature,
  glanceActionForState,
  shouldClearGlanceForState,
  widgetLabel,
  type AiUsageWidgetData,
  type EnabledWidgets,
  type FootballMatchView,
  type FootballWidgetData,
  type LocationResult,
  type NextPrayer,
  type PomodoroAction,
  type PomodoroPhase,
  type PomodoroStatus,
  type PomodoroWidgetData,
  type PrayerMethod,
  type PrayerTime,
  type PrayerWidgetData,
  type QuietHours,
  type StockQuoteView,
  type StocksWidgetData,
  type SystemWidgetData,
  type WeatherBucket,
  type WeatherIconName,
  type WeatherWidgetData,
  type WidgetCard,
  type WidgetGlance,
  type WidgetId,
  type WidgetSnapshot,
  type WidgetsConfigView,
  type WorldClockEntry,
  type WorldClockView,
  type WorldClockWidgetData
} from "./core/widgets";
