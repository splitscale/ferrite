import { describe, expect, it } from "vitest";
import { getLengthKm } from "@splitscale/ferrite-map";
import { CELL_SITES, DISPATCH_JOBS, ISOCHRONE_BANDS, TECHNICIANS } from "@/lib/constants/telecom-dispatch";
import { getCutDistanceMeters, getDriveMinutes, getIsochrones, getSiteStatus, matchTechnicians } from "@/lib/helpers/telecom-dispatch";

const [cut] = DISPATCH_JOBS;
if (!cut) throw new Error("no jobs");

describe("telecom dispatch", () => {
  it("picks the only technician who meets every rule, not the nearest", () => {
    const matches = matchTechnicians({ job: cut, technicians: TECHNICIANS });
    expect(matches.filter(({ isReady }) => isReady).map(({ technician }) => technician.name)).toEqual(["J. Lindqvist"]);
    expect(Math.min(...matches.map(({ driveMinutes }) => driveMinutes))).toBeLessThan(matches[0]?.driveMinutes ?? 0);
  });

  it("names the parts a van is short of", () => {
    const match = matchTechnicians({ job: cut, technicians: TECHNICIANS }).find(({ technician }) => technician.name === "M. Osei");
    expect(match?.missingParts.map(({ number, quantity }) => [number, quantity])).toEqual([["CLS-144", 1]]);
  });

  it("gives every job at least one technician", () => {
    DISPATCH_JOBS.forEach((job) => expect(matchTechnicians({ job, technicians: TECHNICIANS }).some(({ isReady }) => isReady)).toBe(true));
  });

  it("draws drive-time edges that agree with the drive-time estimate", () => {
    getIsochrones(cut).forEach(({ coordinates }, index) => {
      coordinates.forEach(([longitude, latitude]) =>
        expect(getDriveMinutes({ from: { longitude, latitude }, to: cut })).toBeCloseTo(ISOCHRONE_BANDS[index]?.minutes ?? 0, 0),
      );
    });
  });

  it("takes down exactly the sites listed on the fiber cut", () => {
    const affected = CELL_SITES.filter((site) => getSiteStatus(site) !== "Up").map(({ id }) => id);
    expect(affected).toEqual(cut.siteIds);
  });

  it("measures the cut along the cable, not in a straight line", () => {
    const [hub] = CELL_SITES;
    if (!hub) throw new Error("no sites");
    const straight = getLengthKm([[hub.longitude, hub.latitude], [cut.longitude, cut.latitude]]) * 1000;
    expect(getCutDistanceMeters(cut)).toBeGreaterThan(straight);
  });
});
