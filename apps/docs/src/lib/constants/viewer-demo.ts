import type { ViewerFile } from '@splitscale/ferrite-viewer';

export const SAMPLE_IMAGE: ViewerFile = {
  url: '/blocks/grid-storm-response-light.webp',
  name: 'storm-readiness.webp',
  type: 'image/webp',
  size: 61_440,
};

export const SAMPLE_DRAWING: ViewerFile = { url: '/samples/site-plan.svg', name: 'NR-PS-C-101 site plan.svg', type: 'image/svg+xml', size: 7_412 };

export const SAMPLE_SHEET: ViewerFile = { url: '/samples/site-plan-large.png', name: 'NR-PS-C-101 site plan, 6000 px.png', type: 'image/png', size: 125_124 };

export const SAMPLE_TRANSPARENT: ViewerFile = { url: '/samples/mark.png', name: 'mark.png', type: 'image/png', size: 7_620 };

export const SAMPLE_CSV: ViewerFile = { url: '/samples/pump-readings.csv', name: 'pump-readings.csv', type: 'text/csv', size: 214 };

export const SAMPLE_ARCHIVE: ViewerFile = { url: '/blocks/heatmap-dark.webp', name: 'survey-export.zip', size: 4_718_592 };

export const SAMPLE_FILES: readonly ViewerFile[] = [SAMPLE_DRAWING, SAMPLE_SHEET, SAMPLE_IMAGE, SAMPLE_TRANSPARENT, SAMPLE_CSV, SAMPLE_ARCHIVE];
