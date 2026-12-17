'use client';

import { ViewerDemo } from '@/components/viewer-demo';
import { SAMPLE_ARCHIVE } from '@/lib/constants/viewer-demo';

export function ViewerFallback() {
  return <ViewerDemo file={SAMPLE_ARCHIVE} />;
}
