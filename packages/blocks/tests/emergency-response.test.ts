import { describe, expect, it } from "vitest";
import { RESOURCES, SHELTERS, WAREHOUSES } from "@/lib/constants/emergency-response";
import { assessZones, getEvacuationChecks, getPerimeterAcres, getShelterNeed, getSpaces, getSupplyChecks, getTransportNeed, getWaterNeed } from "@/lib/helpers/emergency-response";

const AMBULANCES = RESOURCES.filter(({ kind, status }) => kind === "Ambulance" && status === "Available").length;
const PLAN = { "SV-13": "S3", "SV-14": "S1", "SV-15": "S3" } as const;

describe("emergency response", () => {
  it("only ever grows the fire", () => {
    const sizes = [0, 3, 6, 9, 12].map(getPerimeterAcres);
    expect(sizes).toEqual([...sizes].sort((first, second) => first - second));
  });

  it("leaves a way to evacuate every remaining zone from the start", () => {
    const shelters = new Map(SHELTERS.map((shelter) => [shelter.id, shelter]));
    let ambulances = AMBULANCES;
    for (const [zoneId, shelterId] of Object.entries(PLAN)) {
      const zone = assessZones({ levels: {}, hour: 0 }).find(({ id }) => id === zoneId);
      const shelter = shelters.get(shelterId);
      if (!zone || !shelter) throw new Error("plan names an unknown zone or shelter");
      expect(getEvacuationChecks({ zone, level: "order", shelter, ambulances, hour: 0 }).filter(({ isMet }) => !isMet)).toEqual([]);
      shelters.set(shelterId, { ...shelter, occupancy: shelter.occupancy + getShelterNeed(zone) });
      ambulances -= getTransportNeed(zoneId);
    }
    expect([...shelters.values()].every((shelter) => getSpaces(shelter) >= 0)).toBe(true);
  });

  it("blocks an order given too late to clear the zone", () => {
    const [, , glenEllen] = assessZones({ levels: {}, hour: 3 });
    const [shelter] = SHELTERS;
    if (!glenEllen || !shelter) throw new Error("missing sample data");
    expect(getEvacuationChecks({ zone: glenEllen, level: "order", shelter, ambulances: AMBULANCES, hour: 3 }).some(({ isMet }) => !isMet)).toBe(true);
  });

  it("refuses to lift a notice in the path of the fire", () => {
    const [zone] = assessZones({ levels: {}, hour: 0 });
    const [shelter] = SHELTERS;
    if (!zone || !shelter) throw new Error("missing sample data");
    expect(getEvacuationChecks({ zone, level: "none", shelter, ambulances: 0, hour: 0 }).every(({ isMet }) => isMet)).toBe(false);
  });

  it("plans a gallon of water per person a day and respects stock", () => {
    expect(getWaterNeed(100)).toBe(1140);
    const [shelter] = SHELTERS;
    const [warehouse] = WAREHOUSES;
    if (!shelter || !warehouse) throw new Error("missing sample data");
    expect(getSupplyChecks({ shelter, warehouse, liters: warehouse.waterLiters + 1 }).every(({ isMet }) => isMet)).toBe(false);
  });
});
