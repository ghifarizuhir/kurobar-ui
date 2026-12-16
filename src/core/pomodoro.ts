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

export interface PomodoroState {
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

export interface PomodoroConfig {
  focus_mins: number;
  short_break_mins: number;
  long_break_mins: number;
  sessions_before_long: number;
  task_label: string;
}

export function defaultPomodoroConfig(): PomodoroConfig {
  return {
    focus_mins: 25,
    short_break_mins: 5,
    long_break_mins: 15,
    sessions_before_long: 4,
    task_label: "Deep work",
  };
}

export function defaultPomodoroState(config: PomodoroConfig = defaultPomodoroConfig()): PomodoroState {
  const mins = Math.max(1, config.focus_mins);
  const total_secs = mins * 60;
  return {
    phase: "focus",
    status: "ready",
    remaining_secs: total_secs,
    total_secs,
    formatted: `${String(mins).padStart(2, "0")}:00`,
    progress: 0,
    session: 1,
    sessions_before_long: config.sessions_before_long,
    focus_mins: mins,
    short_break_mins: config.short_break_mins,
    task_label: config.task_label,
  };
}
