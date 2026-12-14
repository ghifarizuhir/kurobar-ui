import type { NotchState } from "./types";

export function isUtilityState(state: NotchState): boolean {
  return state === "capture" || state === "shelf";
}

export function canStartCapture(state: NotchState, inputFocused: boolean): boolean {
  if (inputFocused) return false;
  return state === "mini" || state === "idle" || state === "media";
}

export function canAcceptDrop(state: NotchState): boolean {
  return state === "idle" || state === "media" || state === "shelf";
}

export function shouldQueueDue(state: NotchState, inputFocused: boolean): boolean {
  return inputFocused || state === "expanded" || isUtilityState(state);
}
