"use client";

import { use } from "react";
import { FileViewerContext } from "@/lib/contexts/file-viewer";

export function useFileViewer() {
  const context = use(FileViewerContext);
  if (!context) throw new Error("File viewer parts must be used inside FileViewer");
  return context;
}
