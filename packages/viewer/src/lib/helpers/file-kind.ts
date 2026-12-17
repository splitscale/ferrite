import { BYTE_UNITS, BYTES_PER_UNIT, EXTENSION_KINDS, MIME_KINDS } from "@/lib/constants/viewer";
import type { FileKind, ViewerFile } from "@/lib/types/viewer";

export function getExtension(name: string): string {
  const base = name.split(/[?#]/)[0] ?? name;
  const dot = base.lastIndexOf(".");
  return dot < 0 ? "" : base.slice(dot + 1).toLowerCase();
}

export function getFileKind({ name, type }: Pick<ViewerFile, "name" | "type">): FileKind {
  const fromType = type ? MIME_KINDS.find(([prefix]) => type.startsWith(prefix))?.[1] : undefined;
  return fromType ?? EXTENSION_KINDS[getExtension(name)] ?? "unknown";
}

export function formatFileSize(bytes: number): string {
  const unit = Math.min(BYTE_UNITS.length - 1, Math.floor(Math.log(Math.max(1, bytes)) / Math.log(BYTES_PER_UNIT)));
  const value = bytes / BYTES_PER_UNIT ** unit;
  return `${unit === 0 ? value : value.toFixed(1)} ${BYTE_UNITS[unit]}`;
}
