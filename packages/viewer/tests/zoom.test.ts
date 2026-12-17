import { describe, expect, it } from "vitest";
import { ZOOM } from "@/lib/constants/viewer";
import { IDENTITY_ZOOM, clampScale, fitZoom, getImageTransform, rotate, zoomAt } from "@/lib/helpers/zoom";

const FRAME = { width: 800, height: 600 };

describe("zoom", () => {
  it("keeps the point under the cursor still", () => {
    const point = { x: 200, y: 150 };
    const next = zoomAt({ state: IDENTITY_ZOOM, factor: 2, point });
    expect((point.x - next.x) / next.scale).toBeCloseTo(point.x - IDENTITY_ZOOM.x);
    expect((point.y - next.y) / next.scale).toBeCloseTo(point.y - IDENTITY_ZOOM.y);
  });

  it("stays within the zoom limits", () => {
    expect(clampScale(1000)).toBe(ZOOM.max);
    expect(clampScale(0)).toBe(ZOOM.min);
  });

  it("fits large images and centres them, without enlarging small ones", () => {
    const large = fitZoom({ content: { width: 1600, height: 600 }, frame: FRAME, rotation: 0 });
    expect(large.scale).toBe(0.5);
    expect(large.y).toBe((600 - 600 * 0.5) / 2);
    expect(fitZoom({ content: { width: 100, height: 100 }, frame: FRAME, rotation: 0 }).scale).toBe(1);
  });

  it("swaps width and height when the image is turned sideways", () => {
    expect(fitZoom({ content: { width: 1200, height: 300 }, frame: FRAME, rotation: 90 }).scale).toBe(0.5);
  });

  it("rotates in quarter turns and wraps around", () => {
    expect([0, 90, 180, 270].map(rotate)).toEqual([90, 180, 270, 0]);
  });

  it("places the fitted image in the middle of the frame", () => {
    const content = { width: 960, height: 540 };
    const state = fitZoom({ content, frame: FRAME, rotation: 0 });
    expect(state.x + (content.width * state.scale) / 2).toBeCloseTo(FRAME.width / 2);
    expect(state.y + (content.height * state.scale) / 2).toBeCloseTo(FRAME.height / 2);
    expect(getImageTransform({ state, content })).toMatch(/^translate\([\d.]+px, [\d.]+px\) scale\([\d.]+\) translate\(480px, 270px\)/);
  });
});
