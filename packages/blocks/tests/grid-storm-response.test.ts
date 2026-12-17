import { describe, expect, it } from "vitest";
import { FEEDERS, STOP_WORK_GUST_KMH } from "@/lib/constants/grid-storm-response";
import {
  assessFeeders,
  buildFeeder,
  getDispatchChecks,
  getExposure,
  getGustKmh,
  getGustZones,
  getStandDownHour,
  isUrgent,
} from "@/lib/helpers/grid-storm-response";

const feeders = FEEDERS.map(buildFeeder);
const assess = (clearedSpanIds: ReadonlySet<string>) => assessFeeders({ feeders, clearedSpanIds });

describe("grid storm response", () => {
  it("draws each gust band where the wind reaches that speed", () => {
    getGustZones(12).forEach(({ gustKmh, coordinates }) => {
      const [edge] = coordinates;
      if (!edge) throw new Error("band has no edge");
      expect(getGustKmh({ position: edge, hour: 12 })).toBeCloseTo(gustKmh, 0);
    });
  });

  it("spreads circuits over every risk tier", () => {
    expect(new Set(assess(new Set()).map(({ tier }) => tier))).toEqual(new Set(["high", "elevated", "normal"]));
  });

  it("lowers expected customer minutes when spans are cleared, not customers", () => {
    const before = getExposure(assess(new Set()));
    const urgent = feeders.flatMap(({ spans }) => spans.filter(isUrgent).map(({ id }) => id));
    const after = getExposure(assess(new Set(urgent)));
    expect(after.customerMinutes).toBeLessThan(before.customerMinutes);
    expect(after.customers).toBe(before.customers);
  });

  it("stands crews down at the first hour over the wind limit", () => {
    const hour = getStandDownHour(feeders);
    if (hour === null) throw new Error("the storm never reaches the grid");
    const gustAt = (at: number) => Math.max(...feeders.flatMap(({ coordinates }) => coordinates.map((position) => getGustKmh({ position, hour: at }))));
    expect(gustAt(hour)).toBeGreaterThan(STOP_WORK_GUST_KMH);
    expect(gustAt(hour - 0.5)).toBeLessThanOrEqual(STOP_WORK_GUST_KMH);
  });

  it("blocks work that would end after the stand-down", () => {
    const plan = { spanCount: 2, crews: 2, standDownHour: 11 };
    expect(getDispatchChecks({ ...plan, finishHour: 11 }).every(({ isMet }) => isMet)).toBe(true);
    expect(getDispatchChecks({ ...plan, finishHour: 11.5 }).every(({ isMet }) => isMet)).toBe(false);
  });
});
