export const hasTauri = (): boolean =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export async function safeInvoke<T>(
  cmd: string,
  args?: Record<string, unknown>
): Promise<T | null> {
  if (!hasTauri()) return null;
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export async function safeListen<T>(
  event: string,
  handler: (payload: T) => void
): Promise<() => void> {
  if (!hasTauri()) return () => {};
  const { listen } = await import("@tauri-apps/api/event");
  return listen<T>(event, (e) => handler(e.payload));
}

let keyboardMode = false;

/** Keyboard mode keeps the overlay focusable while the user navigates it. */
export function setKeyboardMode(active: boolean): void {
  keyboardMode = active;
}

export async function setFocusGuard(focusable: boolean): Promise<void> {
  if (!focusable && keyboardMode) return;
  try {
    await safeInvoke("set_notch_focusable", { focusable });
  } catch {
    // Ignore outside Tauri runtime
  }
}
