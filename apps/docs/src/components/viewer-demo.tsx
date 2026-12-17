'use client';

import { FileViewer, FileViewerDownload, FileViewerHeader, FileViewerPreview, ImageViewer, type ViewerFile } from '@splitscale/ferrite-viewer';
import { basePath } from '@/lib/shared';

const RENDERERS = { image: ImageViewer };

export function ViewerDemo({ file }: { file: ViewerFile }) {
  return (
    <FileViewer file={{ ...file, url: `${basePath}${file.url}` }} className="h-[28rem] w-full">
      <FileViewerHeader>
        <FileViewerDownload />
      </FileViewerHeader>
      <FileViewerPreview renderers={RENDERERS} />
    </FileViewer>
  );
}
