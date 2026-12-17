import { describe, expect, it } from "vitest";
import { CANDIDATES, H3_RINGS, OWN_STORES } from "@/lib/constants/site-selection";
import { buildDemandCells, forecastSite, getLeaseChecks, getStoreSales } from "@/lib/helpers/site-selection";

const cells = buildDemandCells();
const forecasts = CANDIDATES.map((candidate) => forecastSite({ candidate, cells }));
const failures = (index: number) => {
  const forecast = forecasts[index];
  if (!forecast) throw new Error("no forecast");
  return getLeaseChecks({ forecast, rentPerSqFt: forecast.candidate.rentPerSqFt, isApproved: false }).filter(({ isMet }) => !isMet).length;
};

describe("site selection", () => {
  it("covers the area with one H3 resolution and no repeats", () => {
    expect(cells).toHaveLength(1 + 3 * H3_RINGS * (H3_RINGS + 1));
    expect(new Set(cells.map(({ id }) => id)).size).toBe(cells.length);
    expect(new Set(cells.map(({ id }) => id.length)).size).toBe(1);
  });

  it("keeps store sales per square foot believable", () => {
    getStoreSales(cells).forEach(({ salesPerSqFt }) => {
      expect(salesPerSqFt).toBeGreaterThan(250);
      expect(salesPerSqFt).toBeLessThan(800);
    });
  });

  it("only takes sales from stores, never adds to them", () => {
    forecasts.forEach(({ transfers, sales, transferred, netNewSales }) => {
      expect(transfers).toHaveLength(OWN_STORES.length);
      transfers.forEach(({ lost }) => expect(lost).toBeGreaterThan(0));
      expect(netNewSales).toBeCloseTo(sales - transferred, 5);
    });
  });

  it("passes one site as offered and fails the rest", () => {
    expect(CANDIDATES.map((_, index) => failures(index) === 0)).toEqual([true, false, false, false]);
  });

  it("lets a lower rent rescue Bee Cave", () => {
    const candidate = CANDIDATES.find(({ id }) => id === "LS-213");
    if (!candidate) throw new Error("no candidate");
    const forecast = forecastSite({ candidate: { ...candidate, rentPerSqFt: 25 }, cells });
    expect(getLeaseChecks({ forecast, rentPerSqFt: 25, isApproved: false }).every(({ isMet }) => isMet)).toBe(true);
  });
});
