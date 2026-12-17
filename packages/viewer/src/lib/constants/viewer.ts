export const FILE_KINDS = ["image", "pdf", "video", "audio", "markdown", "code", "text", "csv", "spreadsheet", "document", "unknown"] as const;

export const KIND_LABELS = {
  image: "Image",
  pdf: "PDF",
  video: "Video",
  audio: "Audio",
  markdown: "Markdown",
  code: "Code",
  text: "Text",
  csv: "CSV",
  spreadsheet: "Spreadsheet",
  document: "Document",
  unknown: "File",
} as const;

export const EXTENSION_KINDS: Readonly<Record<string, (typeof FILE_KINDS)[number]>> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  avif: "image",
  svg: "image",
  bmp: "image",
  ico: "image",
  pdf: "pdf",
  mp4: "video",
  webm: "video",
  mov: "video",
  m4v: "video",
  ogv: "video",
  mp3: "audio",
  wav: "audio",
  flac: "audio",
  ogg: "audio",
  m4a: "audio",
  aac: "audio",
  md: "markdown",
  markdown: "markdown",
  txt: "text",
  log: "text",
  csv: "csv",
  tsv: "csv",
  xlsx: "spreadsheet",
  docx: "document",
  json: "code",
  js: "code",
  jsx: "code",
  ts: "code",
  tsx: "code",
  py: "code",
  go: "code",
  rs: "code",
  java: "code",
  c: "code",
  cpp: "code",
  h: "code",
  css: "code",
  html: "code",
  xml: "code",
  yaml: "code",
  yml: "code",
  toml: "code",
  sql: "code",
  sh: "code",
};

export const MIME_KINDS: readonly (readonly [prefix: string, kind: (typeof FILE_KINDS)[number]])[] = [
  ["image/", "image"],
  ["video/", "video"],
  ["audio/", "audio"],
  ["application/pdf", "pdf"],
  ["text/markdown", "markdown"],
  ["text/csv", "csv"],
  ["text/tab-separated-values", "csv"],
  ["application/vnd.openxmlformats-officedocument.spreadsheetml", "spreadsheet"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml", "document"],
  ["application/json", "code"],
  ["text/plain", "text"],
];

export const ZOOM = { min: 0.05, max: 16, step: 1.25, wheelStep: 0.0015 };

export const ROTATION_STEP_DEGREES = 90;

export const FULL_TURN_DEGREES = 360;

export const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

export const BYTES_PER_UNIT = 1024;
