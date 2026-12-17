import type { FILE_KINDS } from "@/lib/constants/viewer";

export type FileKind = (typeof FILE_KINDS)[number];

export type ViewerFile = {
  url: string;
  name: string;
  type?: string;
  size?: number;
};

export type ZoomState = { scale: number; x: number; y: number; rotation: number };

export type Size = { width: number; height: number };
