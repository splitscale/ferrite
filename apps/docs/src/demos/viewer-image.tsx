'use client';

import { ViewerDemo } from '@/components/viewer-demo';
import { SAMPLE_IMAGE } from '@/lib/constants/viewer-demo';

export function ViewerImage() {
  return <ViewerDemo file={SAMPLE_IMAGE} />;
}
