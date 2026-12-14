export interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PhysicalRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Size {
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function physicalRect(
  selection: SelectionRect,
  viewport: Size,
  image: Size
): PhysicalRect | null {
  if (viewport.width <= 0 || viewport.height <= 0 || image.width <= 0 || image.height <= 0) {
    return null;
  }

  const left = clamp(Math.min(selection.x, selection.x + selection.width), 0, viewport.width);
  const right = clamp(Math.max(selection.x, selection.x + selection.width), 0, viewport.width);
  const top = clamp(Math.min(selection.y, selection.y + selection.height), 0, viewport.height);
  const bottom = clamp(Math.max(selection.y, selection.y + selection.height), 0, viewport.height);

  const scaleX = image.width / viewport.width;
  const scaleY = image.height / viewport.height;
  const width = Math.round((right - left) * scaleX);
  const height = Math.round((bottom - top) * scaleY);

  if (width < 8 || height < 8) return null;

  return {
    x: Math.round(left * scaleX),
    y: Math.round(top * scaleY),
    width,
    height
  };
}
