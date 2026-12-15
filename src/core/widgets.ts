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
  | "hijri"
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
  hijri: boolean;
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

export interface HijriWidgetData {
  id: "hijri";
  weekday: string;
  day: number;
  month: string;
  year: number;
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
  | HijriWidgetData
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
  hijri: "Hijri date",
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
      hijri: false,
      ai_usage: true,
      world_clock: false,
      system: false
    },
    location: null,
    prayer_method: "kemenag",
    prayer_lead_minutes: 15,
    weather_glances: true,
    quiet_hours: { enabled: true, start: "22:00", end: "06:00" },
    world_clocks: []
  };
}
