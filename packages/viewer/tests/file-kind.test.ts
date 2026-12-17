import { describe, expect, it } from "vitest";
import { formatFileSize, getExtension, getFileKind } from "@/lib/helpers/file-kind";

describe("file kind", () => {
  it.each([
    ["photo.JPG", undefined, "image"],
    ["report.pdf", undefined, "pdf"],
    ["clip.webm", undefined, "video"],
    ["notes.md", undefined, "markdown"],
    ["data.tsv", undefined, "csv"],
    ["budget.xlsx", undefined, "spreadsheet"],
    ["letter.docx", undefined, "document"],
    ["main.rs", undefined, "code"],
    ["archive.zip", undefined, "unknown"],
    ["download", "application/pdf", "pdf"],
    ["download.bin", "image/png", "image"],
  ])("%s with type %s is %s", (name, type, kind) => {
    expect(getFileKind({ name, type })).toBe(kind);
  });

  it("reads the extension without query strings", () => {
    expect(getExtension("https://x.test/a/b.Report.PDF?sig=1#page=2")).toBe("pdf");
    expect(getExtension("README")).toBe("");
  });

  it.each([
    [0, "0 B"],
    [512, "512 B"],
    [1536, "1.5 KB"],
    [5 * 1024 ** 3, "5.0 GB"],
  ])("formats %d bytes as %s", (bytes, label) => {
    expect(formatFileSize(bytes)).toBe(label);
  });
});
