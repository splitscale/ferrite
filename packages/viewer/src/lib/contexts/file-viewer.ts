import { createContext } from "react";
import type { FileKind, ViewerFile } from "@/lib/types/viewer";

export type FileViewerContextValue = { file: ViewerFile; kind: FileKind };

export const FileViewerContext = createContext<FileViewerContextValue | null>(null);
