'use client';

import { getFileKind } from '@splitscale/ferrite-viewer';
import { useState } from 'react';
import { ViewerDemo } from '@/components/viewer-demo';
import { SAMPLE_FILES } from '@/lib/constants/viewer-demo';

export function ViewerGallery() {
  const [selected, setSelected] = useState(SAMPLE_FILES[0]);
  if (!selected) return null;
  return (
    <div className="flex h-[30rem] w-full overflow-hidden rounded-sm border border-border">
      <ul aria-label="Files" className="w-56 shrink-0 overflow-y-auto border-r border-border bg-surface-raised p-1">
        {SAMPLE_FILES.map((file) => (
          <li key={file.name}>
            <button
              type="button"
              aria-pressed={file === selected}
              onClick={() => setSelected(file)}
              className="w-full cursor-pointer rounded-sm px-2 py-1 text-left outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-pressed:bg-surface-selected"
            >
              <span className="block truncate text-body">{file.name}</span>
              <span className="block text-body-sm text-fg-muted">{getFileKind(file)}</span>
            </button>
          </li>
        ))}
      </ul>
      <ViewerDemo key={selected.name} file={selected} className="h-full rounded-none border-0" />
    </div>
  );
}
