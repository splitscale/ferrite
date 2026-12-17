import { describe, expect, it } from "vitest";
import { STOP_WORK_GUST_KMH } from "@/lib/constants/grid-storm-response";
import { SPANS, SUBSTATIONS, assessLines, getDispatchChecks, getExposure, getGustCells, getGustKmh, getStandDownHour, needsWork } from "@/lib/helpers/grid-storm-response";

describe("transmission storm readiness", () => {
  it("uses real network data with substations and tree spans", () => {
    expect(assessLines(new Set()).length).toBeGreaterThan(100);
    expect(SUBSTATIONS.length).toBeGreaterThan(20);
    expect(SPANS.filter(needsWork).length).toBeGreaterThan(0);
  });

  it("spreads lines over every risk tier", () => {
    expect(new Set(assessLines(new Set()).map(({ tier }) => tier))).toEqual(new Set(["high", "elevated", "normal"]));
  });

  it("lowers risk when spans are trimmed", () => {
    const before = getExposure(assessLines(new Set()));
    const after = getExposure(assessLines(new Set(SPANS.map(({ id }) => id))));
    expect(after.customerMinutes).toBeLessThan(before.customerMinutes);
  });

  it("covers the area with gust cells that follow the storm", () => {
    const early = getGustCells(0);
    const peak = getGustCells(15);
    expect(early.length).toBeGreaterThan(200);
    expect(Math.max(...peak.map(({ gustKmh }) => gustKmh))).toBeGreaterThan(Math.max(...early.map(({ gustKmh }) => gustKmh)));
  });

  it("stands crews down at the first hour over the wind limit", () => {
    const lines = assessLines(new Set());
    const hour = getStandDownHour(lines);
    if (hour === null) throw new Error("the storm never reaches the grid");
    const gustAt = (at: number) => Math.max(...lines.flatMap(({ coordinates }) => coordinates.map((position) => getGustKmh({ position, hour: at }))));
    expect(gustAt(hour)).toBeGreaterThan(STOP_WORK_GUST_KMH);
    expect(gustAt(hour - 0.5)).toBeLessThanOrEqual(STOP_WORK_GUST_KMH);
  });

  it("blocks work that would end after the stand-down", () => {
    const plan = { spanCount: 2, crews: 2, standDownHour: 11 };
    expect(getDispatchChecks({ ...plan, finishHour: 11 }).every(({ isMet }) => isMet)).toBe(true);
    expect(getDispatchChecks({ ...plan, finishHour: 11.5 }).every(({ isMet }) => isMet)).toBe(false);
  });
});
