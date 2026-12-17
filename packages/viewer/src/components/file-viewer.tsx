"use client";

import { Download, File, FileText, Image, Music, Sheet, Video, type LucideIcon } from "lucide-react";
import { useMemo, type ComponentProps, type ComponentType } from "react";
import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, cn } from "@splitscale/ferrite";
import { useFileViewer } from "@/hooks/use-file-viewer";
import { KIND_LABELS } from "@/lib/constants/viewer";
import { FileViewerContext } from "@/lib/contexts/file-viewer";
import { formatFileSize, getExtension, getFileKind } from "@/lib/helpers/file-kind";
import type { FileKind, ViewerFile } from "@/lib/types/viewer";

const KIND_ICONS: Readonly<Record<FileKind, LucideIcon>> = {
  image: Image,
  pdf: FileText,
  video: Video,
  audio: Music,
  markdown: FileText,
  code: FileText,
  text: FileText,
  csv: Sheet,
  spreadsheet: Sheet,
  document: FileText,
  unknown: File,
};

export type FileViewerProps = ComponentProps<"div"> & { file: ViewerFile };

export function FileViewer({ file, className, ...props }: FileViewerProps) {
  const context = useMemo(() => ({ file, kind: getFileKind(file) }), [file]);
  return (
    <FileViewerContext value={context}>
      <div
        data-slot="file-viewer"
        data-kind={context.kind}
        className={cn("flex min-h-0 flex-col overflow-hidden rounded-sm border border-border bg-surface text-body text-fg", className)}
        {...props}
      />
    </FileViewerContext>
  );
}

export function FileViewerHeader({ className, children, ...props }: ComponentProps<"div">) {
  const { file, kind } = useFileViewer();
  const Icon = KIND_ICONS[kind];
  return (
    <div
      data-slot="file-viewer-header"
      className={cn("flex h-10 shrink-0 items-center gap-2 border-b border-border bg-surface-raised px-2", className)}
      {...props}
    >
      <Icon aria-hidden className="size-4 shrink-0 text-fg-muted" />
      <span className="min-w-0 truncate font-medium">{file.name}</span>
      <span className="shrink-0 text-body-sm text-fg-muted">
        {KIND_LABELS[kind]}
        {file.size === undefined ? null : `, ${formatFileSize(file.size)}`}
      </span>
      <div className="ml-auto flex shrink-0 items-center gap-1">{children}</div>
    </div>
  );
}

export function FileViewerDownload({ children, ...props }: Omit<ComponentProps<typeof Button>, "render">) {
  const { file } = useFileViewer();
  return (
    <Button
      data-slot="file-viewer-download"
      nativeButton={false}
      render={<a href={file.url} download={file.name} />}
      aria-label={children ? undefined : `Download ${file.name}`}
      size={children ? "default" : "icon"}
      variant="ghost"
      {...props}
    >
      <Download />
      {children}
    </Button>
  );
}

export function FileViewerContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="file-viewer-content" className={cn("relative min-h-0 flex-1", className)} {...props} />;
}

export type FileViewerFallbackProps = ComponentProps<typeof Empty> & { title?: string; description?: string };

export function FileViewerFallback({ title, description, className, ...props }: FileViewerFallbackProps) {
  const { file, kind } = useFileViewer();
  const Icon = KIND_ICONS[kind];
  const extension = getExtension(file.name);
  return (
    <Empty data-slot="file-viewer-fallback" className={cn("h-full", className)} {...props}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{title ?? "No preview for this file"}</EmptyTitle>
        <EmptyDescription>{description ?? `${extension ? `.${extension} files` : "This file"} can't be shown here. Download it to open it.`}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <FileViewerDownload variant="default">Download</FileViewerDownload>
      </EmptyContent>
    </Empty>
  );
}

export type FileRenderer = ComponentType;

export type FileViewerPreviewProps = { renderers: Partial<Record<FileKind, FileRenderer>> };

export function FileViewerPreview({ renderers }: FileViewerPreviewProps) {
  const { kind } = useFileViewer();
  const Renderer = renderers[kind] ?? FileViewerFallback;
  return <Renderer />;
}
