const UNITS = ["B", "KB", "MB", "GB"] as const;

export function formatBytes(bytes: number): string {
  const safe = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  let value = safe;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const text =
    unit === 0
      ? `${Math.round(value)}`
      : value >= 10
        ? `${Math.round(value)}`
        : `${value.toFixed(1).replace(/\.0$/, "")}`;
  return `${text} ${UNITS[unit]}`;
}

export function relativeAge(createdAt: number, now = Math.floor(Date.now() / 1000)): string {
  const seconds = Math.max(0, now - createdAt);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86_400)}d`;
}

export type FileCategory = "image" | "video" | "audio" | "archive" | "document" | "other";

export function categoryForMime(mime: string | null): FileCategory {
  if (!mime) return "other";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime === "application/pdf" || mime.startsWith("text/")) return "document";
  if (
    mime === "application/zip" ||
    mime === "application/x-7z-compressed" ||
    mime === "application/x-rar-compressed" ||
    mime === "application/gzip" ||
    mime === "application/x-tar"
  ) {
    return "archive";
  }
  return "other";
}
