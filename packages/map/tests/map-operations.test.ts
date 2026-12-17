import { describe, expect, it } from "vitest";
import { getScale, getTrackPointAt, getTrackUntil } from "@/lib/helpers/map-operations";

const TRACK = [
  { longitude: 0, latitude: 0, value: 0, time: 0 },
  { longitude: 2, latitude: 4, value: 10, time: 10 },
];

describe("tracks", () => {
  it("interpolates position and value between points", () => {
    expect(getTrackPointAt({ points: TRACK, time: 5 })).toEqual({ longitude: 1, latitude: 2, value: 5, time: 5 });
  });

  it("stops at either end", () => {
    expect(getTrackPointAt({ points: TRACK, time: -1 })).toEqual(TRACK[0]);
    expect(getTrackPointAt({ points: TRACK, time: 11 })).toEqual(TRACK[1]);
  });

  it("ends the visible track at the selected time", () => {
    expect(getTrackUntil({ points: TRACK, until: 5 }).map(({ time }) => time)).toEqual([0, 5]);
    expect(getTrackUntil({ points: TRACK, until: 10 })).toHaveLength(2);
    expect(getTrackUntil({ points: TRACK, until: -1 })).toEqual([]);
  });
});

describe("scale bar", () => {
  it.each([
    ["metric", 100, "5 km"],
    ["nautical", 100, "5 nmi"],
    ["imperial", 2, "500 ft"],
    ["metric", 2, "100 m"],
  ] as const)("rounds %s at %d m per pixel to %s", (unit, metersPerPixel, label) => {
    const scale = getScale({ metersPerPixel, maxWidth: 96, unit });
    expect(scale.label).toBe(label);
    expect(scale.width).toBeLessThanOrEqual(96);
  });
});
