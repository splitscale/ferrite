import { describe, expect, it } from "vitest";
import { closeRing, getCircle, getDistanceKm, getOffset, isInRing, isLineInRing } from "@/lib/helpers/map-geometry";
import type { MapCoordinates } from "@/lib/types/map";

const LONDON: MapCoordinates = [-0.1276, 51.5072];
const PARIS: MapCoordinates = [2.3522, 48.8566];
const SQUARE: MapCoordinates[] = [[0, 0], [2, 0], [2, 2], [0, 2]];

describe("map geometry", () => {
  it("measures great-circle distance", () => {
    expect(getDistanceKm(LONDON, PARIS)).toBeCloseTo(343.5, 0);
  });

  it("offsets by the distance asked for", () => {
    expect(getDistanceKm(LONDON, getOffset({ from: LONDON, eastKm: 3, northKm: 4 }))).toBeCloseTo(5, 1);
  });

  it("draws circles at the given radius", () => {
    const circle = getCircle({ center: PARIS, radiusKm: 5 });
    expect(circle[0]).toEqual(circle.at(-1));
    circle.forEach((point) => expect(getDistanceKm(PARIS, point)).toBeCloseTo(5, 1));
  });

  it("closes an open ring once", () => {
    const closed = closeRing(SQUARE);
    expect(closed).toHaveLength(5);
    expect(closeRing(closed)).toHaveLength(5);
  });

  it("tells points inside a ring from points outside", () => {
    expect(isInRing([1, 1], SQUARE)).toBe(true);
    expect(isInRing([3, 1], SQUARE)).toBe(false);
  });

  it("finds a line that crosses a ring with no point inside it", () => {
    expect(isLineInRing([[-1, 1], [3, 1]], SQUARE)).toBe(true);
    expect(isLineInRing([[-1, 3], [3, 3]], SQUARE)).toBe(false);
  });
});
