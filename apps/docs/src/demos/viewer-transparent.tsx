'use client';

import { ViewerDemo } from '@/components/viewer-demo';
import { SAMPLE_TRANSPARENT } from '@/lib/constants/viewer-demo';

export function ViewerTransparent() {
  return <ViewerDemo file={SAMPLE_TRANSPARENT} />;
}
