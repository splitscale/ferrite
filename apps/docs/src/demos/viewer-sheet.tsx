'use client';

import { ViewerDemo } from '@/components/viewer-demo';
import { SAMPLE_SHEET } from '@/lib/constants/viewer-demo';

export function ViewerSheet() {
  return <ViewerDemo file={SAMPLE_SHEET} />;
}
