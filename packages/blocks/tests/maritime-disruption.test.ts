import { describe, expect, it } from "vitest";
import { VESSELS } from "@/lib/constants/maritime-disruption";
import { ROUTE_NM, assessShipments, getArrivalDay, getRecoveryChecks, getVesselState } from "@/lib/helpers/maritime-disruption";
import type { RecoveryId } from "@/lib/types/maritime-disruption";

const find = (id: string, shipments = assessShipments({ routes: {}, decisions: {} })) => {
  const shipment = shipments.find((candidate) => candidate.id === id);
  if (!shipment) throw new Error(`no shipment ${id}`);
  return shipment;
};
const allowed = (id: string): RecoveryId[] =>
  find(id)
    .recoveries.filter((recovery) => getRecoveryChecks(recovery).every(({ isMet }) => isMet))
    .map((recovery) => recovery.id);

describe("maritime disruption", () => {
  it("matches published sailing distances within five percent", () => {
    expect(Math.abs(ROUTE_NM.suez / 8300 - 1)).toBeLessThan(0.05);
    expect(Math.abs(ROUTE_NM.cape / 11_800 - 1)).toBeLessThan(0.05);
  });

  it.each([
    ["PO-48227", ["reroute"]],
    ["PO-48213", ["air", "swap"]],
    ["PO-48190", ["air"]],
    ["PO-48175", ["swap"]],
  ])("%s can only be recovered by %j", (id, expected) => {
    expect(allowed(id)).toEqual(expected);
  });

  it("keeps the cost of a reroute in the plan", () => {
    const rerouted = find("PO-48227", assessShipments({ routes: { V1: "cape" }, decisions: {} }));
    expect(rerouted.current.gapDays).toBe(0);
    expect(rerouted.current.recoveryCost).toBe(11 * 1850);
  });

  it("anchors ships at Suez and moors them on the arrival day", () => {
    const [vessel] = VESSELS;
    if (!vessel) throw new Error("no vessels");
    const arrival = getArrivalDay({ vessel, route: "suez" });
    expect(getVesselState({ vessel, route: "suez", day: 15 })).toMatchObject({ status: "At anchor", speedKn: 0 });
    expect(getVesselState({ vessel, route: "suez", day: arrival }).status).toBe("Moored");
    expect(getVesselState({ vessel, route: "cape", day: 15 }).status).toBe("Under way using engine");
  });
});
