import { FULL_TURN_DEGREES, ROTATION_STEP_DEGREES, ZOOM } from "@/lib/constants/viewer";
import type { Size, ZoomState } from "@/lib/types/viewer";

export const IDENTITY_ZOOM: ZoomState = { scale: 1, x: 0, y: 0, rotation: 0 };

export function clampScale(scale: number): number {
  return Math.min(ZOOM.max, Math.max(ZOOM.min, scale));
}

export function zoomAt({ state, factor, point }: { state: ZoomState; factor: number; point: { x: number; y: number } }): ZoomState {
  const scale = clampScale(state.scale * factor);
  const ratio = scale / state.scale;
  return { ...state, scale, x: point.x - (point.x - state.x) * ratio, y: point.y - (point.y - state.y) * ratio };
}

export function getRotatedSize({ content, rotation }: { content: Size; rotation: number }): Size {
  const isSideways = Math.abs(rotation / ROTATION_STEP_DEGREES) % 2 === 1;
  return isSideways ? { width: content.height, height: content.width } : content;
}

export function fitZoom({ content, frame, rotation }: { content: Size; frame: Size; rotation: number }): ZoomState {
  const rotated = getRotatedSize({ content, rotation });
  if (rotated.width === 0 || rotated.height === 0) return { ...IDENTITY_ZOOM, rotation };
  const scale = clampScale(Math.min(1, frame.width / rotated.width, frame.height / rotated.height));
  return { scale, rotation, x: (frame.width - content.width * scale) / 2, y: (frame.height - content.height * scale) / 2 };
}

export function rotate(rotation: number): number {
  return (rotation + ROTATION_STEP_DEGREES) % FULL_TURN_DEGREES;
}

export function formatZoom(scale: number): string {
  return `${Math.round(scale * 100)}%`;
}

export function getImageTransform({ state: { x, y, scale, rotation }, content }: { state: ZoomState; content: Size | null }): string {
  const halfWidth = (content?.width ?? 0) / 2;
  const halfHeight = (content?.height ?? 0) / 2;
  return `translate(${x}px, ${y}px) scale(${scale}) translate(${halfWidth}px, ${halfHeight}px) rotate(${rotation}deg) translate(${-halfWidth}px, ${-halfHeight}px)`;
}
