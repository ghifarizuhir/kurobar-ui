import type { IconName } from "../components/Icon.svelte";
import type { NotchState } from "./types";

export interface AiToolQuota {
  id: string;
  name: string;
  short_mark: string;
  used_percent: number;
  reset_label: string;
  working: boolean;
  level: string;
}

export type WidgetId =
  | "prayer"
  | "weather"
  | "football"
  | "stocks"
  | "pomodoro"
  | "ai_usage"
  | "world_clock"
  | "system";

export type WeatherBucket =
  | "clear"
  | "partly_cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunderstorm";

export type WeatherIconName = "sun" | "cloud-sun" | "cloud" | "rain" | "snow" | "storm";

export type PrayerMethod = "kemenag" | "mwl" | "isna" | "umm_al_qura";

export interface EnabledWidgets {
  prayer: boolean;
  weather: boolean;
  football: boolean;
  stocks: boolean;
  pomodoro: boolean;
  ai_usage: boolean;
  world_clock: boolean;
  system: boolean;
}

export interface QuietHours {
  enabled: boolean;
  start: string;
  end: string;
}

export interface LocationResult {
  label: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface WorldClockEntry {
  label: string;
  timezone: string;
}

export interface WidgetsConfigView {
  enabled: EnabledWidgets;
  location: LocationResult | null;
  prayer_method: PrayerMethod;
  prayer_lead_minutes: number;
  weather_glances: boolean;
  quiet_hours: QuietHours;
  world_clocks: WorldClockEntry[];
  football_leagues: string[];
  stock_symbols: string[];
  pomodoro_focus_mins?: number;
  pomodoro_short_break_mins?: number;
  pomodoro_long_break_mins?: number;
  pomodoro_sessions_before_long?: number;
  pomodoro_task_label?: string;
}

export interface PrayerTime {
  name: string;
  time: string;
}

export interface NextPrayer extends PrayerTime {
  in_minutes: number;
}

export interface WorldClockView {
  label: string;
  time: string;
  day_offset: number;
}

export interface PrayerWidgetData {
  id: "prayer";
  available: boolean;
  location_label: string | null;
  date_label: string | null;
  next: NextPrayer | null;
  times: PrayerTime[];
}

export interface WeatherWidgetData {
  id: "weather";
  available: boolean;
  stale: boolean;
  location_label: string | null;
  temperature_c: number | null;
  bucket: WeatherBucket | null;
  icon: WeatherIconName | null;
  high_c: number | null;
  low_c: number | null;
  precip_chance: number | null;
  updated_at: number | null;
  error: string | null;
}

export interface FootballMatchView {
  id: string;
  league_code: string;
  status: string;
  minute: string;
  home_code: string;
  home_name: string;
  home_score: number | null;
  away_code: string;
  away_name: string;
  away_score: number | null;
  detail: string;
}

export interface FootballWidgetData {
  id: "football";
  available: boolean;
  stale: boolean;
  matches: FootballMatchView[];
  error: string | null;
}

export interface StockQuoteView {
  symbol: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  change_percent: number;
  open: number | null;
  high: number | null;
  low: number | null;
  currency: string;
  sparkline: number[];
}

export interface StocksWidgetData {
  id: "stocks";
  available: boolean;
  stale: boolean;
  quotes: StockQuoteView[];
  error: string | null;
}

export type PomodoroPhase = "focus" | "short_break" | "long_break";
export type PomodoroStatus = "ready" | "running" | "paused";

export type PomodoroAction =
  | { type: "start" }
  | { type: "pause" }
  | { type: "toggle" }
  | { type: "reset" }
  | { type: "skip" }
  | { type: "set_preset"; minutes: number }
  | { type: "set_task"; label: string };

export interface PomodoroWidgetData {
  id: "pomodoro";
  phase: PomodoroPhase;
  status: PomodoroStatus;
  remaining_secs: number;
  total_secs: number;
  formatted: string;
  progress: number;
  session: number;
  sessions_before_long: number;
  focus_mins: number;
  short_break_mins: number;
  task_label: string;
}

export interface AiUsageWidgetData {
  id: "ai_usage";
  tools: AiToolQuota[];
}

export interface WorldClockWidgetData {
  id: "world_clock";
  clocks: WorldClockView[];
}

export interface SystemWidgetData {
  id: "system";
  cpu_percent: number;
  memory_percent: number;
  memory_used_mb: number;
  memory_total_mb: number;
}

export type WidgetSnapshot = Exclude<WidgetCard, AiUsageWidgetData>;
export type WidgetCard =
  | PrayerWidgetData
  | WeatherWidgetData
  | FootballWidgetData
  | StocksWidgetData
  | PomodoroWidgetData
  | AiUsageWidgetData
  | WorldClockWidgetData
  | SystemWidgetData;

export interface WidgetGlance {
  widget_id: WidgetId;
  icon: IconName;
  label: string;
  value: string;
  accent: string;
  dedupe_key: string;
}

export const PENDING_GLANCE_TTL_MS = 60_000;

const LABELS: Record<WidgetId, string> = {
  prayer: "Prayer times",
  weather: "Weather",
  football: "Live football",
  stocks: "Live stocks",
  pomodoro: "Pomodoro",
  ai_usage: "AI usage",
  world_clock: "World clock",
  system: "System monitor"
};

export function widgetLabel(id: WidgetId): string {
  return LABELS[id];
}

export function clampWidgetIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(index, 0), count - 1);
}

export function formatTemperature(c: number): string {
  return `${Math.round(c)}°`;
}

export function dayOffsetLabel(offset: number): string {
  if (offset > 0) return "+1d";
  if (offset < 0) return "-1d";
  return "";
}

export function glanceActionForState(state: NotchState): "show" | "hold" | "drop" {
  if (state === "idle" || state === "media" || state === "mini") return "show";
  if (state === "peek" || state === "volume") return "hold";
  return "drop";
}

export function shouldClearGlanceForState(state: NotchState): boolean {
  return state === "expanded" || state === "task" || state === "capture" || state === "shelf";
}

export function defaultWidgetsConfig(): WidgetsConfigView {
  return {
    enabled: {
      prayer: false,
      weather: true,
      football: false,
      stocks: false,
      pomodoro: true,
      ai_usage: true,
      world_clock: false,
      system: false
    },
    location: null,
    prayer_method: "kemenag",
    prayer_lead_minutes: 15,
    weather_glances: true,
    quiet_hours: { enabled: true, start: "22:00", end: "06:00" },
    world_clocks: [],
    football_leagues: ["eng.1", "esp.1", "uefa.champions"],
    stock_symbols: ["NVDA", "AAPL", "TSLA"],
    pomodoro_focus_mins: 25,
    pomodoro_short_break_mins: 5,
    pomodoro_long_break_mins: 15,
    pomodoro_sessions_before_long: 4,
    pomodoro_task_label: "Deep work"
  };
}
