'use client';

import { FileViewer, FileViewerDownload, FileViewerHeader, FileViewerPreview, ImageViewer, type ViewerFile } from '@splitscale/ferrite-viewer';
import { cn } from '@splitscale/ferrite';
import { basePath } from '@/lib/shared';

const RENDERERS = { image: ImageViewer };

export function ViewerDemo({ file, className }: { file: ViewerFile; className?: string }) {
  return (
    <FileViewer file={{ ...file, url: `${basePath}${file.url}` }} className={cn('h-[28rem] w-full', className)}>
      <FileViewerHeader>
        <FileViewerDownload />
      </FileViewerHeader>
      <FileViewerPreview renderers={RENDERERS} />
    </FileViewer>
  );
}
