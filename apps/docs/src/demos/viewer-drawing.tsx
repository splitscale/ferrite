'use client';

import { ViewerDemo } from '@/components/viewer-demo';
import { SAMPLE_DRAWING } from '@/lib/constants/viewer-demo';

export function ViewerDrawing() {
  return <ViewerDemo file={SAMPLE_DRAWING} />;
}
